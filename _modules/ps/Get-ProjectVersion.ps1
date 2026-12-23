# Captured at load time, outside the function, because $MyInvocation inside a function
# describes the CALL, not this file. Used only as a fallback anchor - see .DESCRIPTION.
$GetProjectVersionHome = $null
if ($MyInvocation.MyCommand.Path) {
    $GetProjectVersionHome = Split-Path -Parent $MyInvocation.MyCommand.Path
}

function Get-ProjectVersion {
    <#
    .SYNOPSIS
        Resolve a project's current version from its CHANGELOG. Self-locating. Never invents one.

    .DESCRIPTION
        Finds the project it is running inside, locates that project's changelog, and returns
        the newest version stamp in it as a structured result. When no version can be read it
        returns Version = $null with a Reason - it never substitutes a placeholder, a zero
        version, or a guess. Deciding what to record in that case belongs to the caller.

        ANCHORING
        -Path is optional. With no -Path the function works out where it is, in this order:

            1. The calling script's directory ($MyInvocation.ScriptName)
            2. This file's own directory, captured at dot-source time
            3. The current location, only if this file's path could not be determined

        Order 1 before 2 is deliberate and is the whole reason this function can be shared.
        A copy of this file living in a central module directory is dot-sourced by scripts in
        many different projects. Anchoring on this file's location would make every one of
        those callers report the MODULE's version. Anchoring on the caller's script makes each
        one report its own project's version, which is what the caller asked for.

        Step 2 covers the case where there is no calling script at all, which in practice means
        an interactive prompt. Note what it does NOT do: it does not consult the working
        directory. A dot-sourced copy answers for the project the FILE lives in, so sourcing
        a project's own copy reports that project no matter where the console happens to be
        standing. That is the intended behaviour for a per-project vendored copy.

        The consequence, and it is deliberate rather than a defect: a SHARED copy dot-sourced
        at a prompt reports the version of the repository holding the shared copy, from
        anywhere. There is no upward search that could fix this, because the file genuinely
        does live in that repository. At a prompt, pass -Path to say which project you mean:

            Get-ProjectVersion -Path $PWD

        When no anchor can be resolved at all the function reports Anchor 'None' and reason
        'NoAnchorResolved' rather than guessing.

        A caller that already knows its project root should still pass -Path. Explicit beats
        inferred, and some callers resolve their root in ways this function cannot see - the
        SCCM orchestrator, for example, prefers a mapped drive over the UNC path it launched from.

        FINDING THE PROJECT ROOT
        From the anchor, the function walks up toward the filesystem root for -SearchDepth
        levels. At each level it probes docs/CHANGELOG.md, then CHANGELOG.md. The first file
        that yields a version wins, and that level is reported as ProjectRoot. A docs/ folder
        holding a changelog is the house signal for "this is a project root", so the nearest
        enclosing project wins - which is correct for nested projects such as
        palimpsest/src/storage, which carries its own docs/CHANGELOG.md.

        docs/ is probed before the root because the house convention keeps the real file in
        docs/ and a symbolic link to it at the project root. Surveyed 2026-08-31: seven of
        eight sampled projects have root CHANGELOG.md as a SymbolicLink -> docs/CHANGELOG.md,
        and the eighth has docs/ only. Probing docs/ first means Source normally names the
        real file rather than the link. When the link is what gets read - a project with no
        docs/ folder - RealSource reports the resolved target.

        FORMAT TIERS
        The house changelog format is not uniform across the fleet,
        so matching is tiered. Each line is tested against all three tiers in order and
        the first line to match any tier wins, because the newest entry sits at the top of the
        file. Scanning the whole file for tier 1 before trying tier 2 would return a stale
        version from a project whose newest entry happens to use the bracketless form.

            Bracketed  ## [2026.08.26.686] - 2026-08-26     the documented house format
            Bare       ## 2026.04.23.129 - Fix: ...         Tools/rebootprompt
            Loose      version stamp early in any heading   last-resort catch

        The sequence segment is matched as \d{1,6}, not \d{3}. Palimpsest passed 1000 entries
        and now stamps 2026.08.31.1335; a fixed three-digit pattern silently stops matching
        that project entirely.

        Semantic-version headings (## 1.2.3) are deliberately NOT matched. Third-party
        changelogs vendored under node_modules use that shape, and matching it would let a
        dependency's version be reported as the project's own.

        WHAT THIS DOES NOT DO
        It does not read version stamps out of source-file comment headers, module manifests,
        or git tags. The changelog is the single source of truth.

    .PARAMETER Path
        Optional. A changelog file, or a directory to search up from. When omitted the function
        anchors itself as described above. A file is parsed directly with no directory search.

        An explicit -Path that does not exist is refused, with Reason 'PathNotFound', rather
        than being used as a starting point for the upward search. Passing a path is an
        assertion about where the changelog is; searching up from a typo would quietly find a
        neighbouring project's changelog and report that version as this project's. An inferred
        anchor is not held to this, since a guess is what it is and searching is the point.

    .PARAMETER SearchDepth
        How many parent directories to walk. Default 6, enough to reach a project root from a
        deeply nested helper directory. Zero confines the search to the anchor directory itself.

    .INPUTS
        None. This function does not accept pipeline input.

    .OUTPUTS
        PSObject with the following properties:
            Found        [bool]    whether a version was read
            Version      [string]  the version stamp, or $null - never a placeholder
            Source       [string]  changelog path that supplied it, as probed
            RealSource   [string]  resolved target when Source is a symbolic link, else Source
            ProjectRoot  [string]  directory the changelog was found under
            LineNumber   [int]     line the stamp was read from
            Format       [string]  which tier matched: Bracketed, Bare, or Loose
            Anchor       [string]  how the search start was chosen: Parameter, Caller, Module, Location
            Reason       [string]  why the lookup failed, or $null on success
            Probed       [array]   every candidate path considered, in order

    .EXAMPLE
        (Get-ProjectVersion).Version

        The common case. No arguments: the function anchors on the calling script, walks up to
        that script's project root, and reads its changelog. Returns $null rather than a
        fabricated version when nothing is found, so a bare property access stays honest.

    .EXAMPLE
        $v = Get-ProjectVersion
        if ($v.Found) { $version = $v.Version } else { $version = 'CHANGELOG_NOT_FOUND' }

        The function reports; the caller decides what an absent version means for its own
        data contract.

    .EXAMPLE
        Get-ProjectVersion -Path $Global:ScriptPath

        Explicit anchor, for a caller that has already resolved its own root more precisely
        than this function could.

    .EXAMPLE
        Get-ProjectVersion -Path 'C:\repo\docs\CHANGELOG.md'

        Parse one specific file, skipping the directory search entirely.

    .NOTES
        ===========================================================================
         Created on:    2026-08-31
         Created by:    Curtis Leggett
         Organization:  CorSI, HP Inc.
         Filename:      Get-ProjectVersion.ps1
         Version:       2026.08.31.688
        ===========================================================================

        PowerShell 2.0 compatible. No [pscustomobject], no [ordered], no -in,
        no [string]::IsNullOrWhiteSpace, no nested try/catch.

        Symbolic-link resolution is best-effort by design. Get-Item exposes no Target property
        under PowerShell 2.0, so the property is probed before use and RealSource falls back to
        Source when it is absent. Nothing depends on the resolution succeeding.

        Reads line by line and stops at the first match rather than loading the whole file.
        Fleet changelogs run to thousands of entries and the answer is always within the first
        few lines. This also keeps the logic portable to the Python, JavaScript, and shell
        versions of this module, where line-at-a-time reading with an early exit is the
        natural idiom.

        Logging is emitted through Write-Log when it is loaded, and skipped when it is not.
        This function is expected to run during bootstrap, before the logging surface exists,
        so it cannot depend on it. The structured Reason is always populated so a caller can
        log the outcome once logging is available.
    #>
    [CmdletBinding()]
    [OutputType([PSObject])]
    param (
        [Parameter(Mandatory = $false)]
        [string]$Path,

        [Parameter(Mandatory = $false)]
        [int]$SearchDepth = 6
    )

    # Result scaffold. Built with Add-Member for deterministic property order,
    # since PS 2.0 hashtables do not preserve insertion order.
    $result = New-Object PSObject
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Found'       -Value $false
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Version'     -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Source'      -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'RealSource'  -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'ProjectRoot' -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'LineNumber'  -Value 0
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Format'      -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Anchor'      -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Reason'      -Value $null
    Add-Member -InputObject $result -MemberType NoteProperty -Name 'Probed'      -Value @()

    # Write-Log may not exist yet - this function runs during bootstrap.
    $canLog = $false
    if (Get-Command -Name 'Write-Log' -ErrorAction SilentlyContinue) { $canLog = $true }

    # --- Anchor selection. Caller before module: see .DESCRIPTION for why that order matters. ---
    if (-not [string]::IsNullOrEmpty($Path)) {
        $result.Anchor = 'Parameter'
    }
    elseif ($MyInvocation.ScriptName) {
        $Path          = Split-Path -Parent $MyInvocation.ScriptName
        $result.Anchor = 'Caller'
    }
    elseif (-not [string]::IsNullOrEmpty($GetProjectVersionHome)) {
        # No calling script, so anchor on this file's own directory, captured at
        # dot-source time. A dot-sourced copy answers for the project it lives in and
        # never consults the working directory. See ANCHORING for the shared-copy note.
        $Path          = $GetProjectVersionHome
        $result.Anchor = 'Module'
    }
    else {
        $here = ''
        $loc  = Get-Location -ErrorAction SilentlyContinue
        if ($loc) { $here = $loc.Path }
        $Path          = $here
        $result.Anchor = 'Location'
    }

    if ([string]::IsNullOrEmpty($Path)) {
        $result.Anchor = 'None'
        $result.Reason = 'NoAnchorResolved: no path, no calling script, no working directory'
        return $result
    }

    # An explicit -Path that does not exist is a caller error, not a search hint. Searching up
    # from it would quietly land on a neighbouring project's changelog and report that version
    # as this one's - a confident wrong answer, which is worse than no answer. Refuse instead.
    # Inferred anchors are exempt: those are a guess by construction and searching is the point.
    if ($result.Anchor -eq 'Parameter' -and -not (Test-Path -Path $Path)) {
        $result.Reason = "PathNotFound: '$Path'"
        if ($canLog) {
            Write-Log -Severity Warning -Message "ChangelogParse refused: -Path does not exist: '$Path'"
        }
        return $result
    }

    # --- Build the candidate list. A file is taken as-is; a directory is walked up. ---
    $candidates = @()
    $roots      = @()
    $isFile     = $false
    if (Test-Path -Path $Path) {
        $item = Get-Item -Path $Path -ErrorAction SilentlyContinue
        if ($item -and -not $item.PSIsContainer) { $isFile = $true }
    }

    if ($isFile) {
        $candidates += $Path
        $roots      += (Split-Path -Parent $Path)
    }
    else {
        $dir   = $Path
        $level = 0
        while ($dir -and $level -le $SearchDepth) {
            # docs/ first: the house convention keeps the real file there and a symlink at
            # the root, so this order makes Source name the real file.
            # Join twice rather than embedding a separator, so the path is correct on both
            # Windows and the non-Windows hosts the ported modules will run on.
            $candidates += (Join-Path (Join-Path $dir 'docs') 'CHANGELOG.md')
            $roots      += $dir
            $candidates += (Join-Path $dir 'CHANGELOG.md')
            $roots      += $dir

            $parent = Split-Path -Path $dir -Parent
            if ([string]::IsNullOrEmpty($parent) -or $parent -eq $dir) { break }
            $dir = $parent
            $level++
        }
    }
    $result.Probed = $candidates

    # Tiers are ordered most-specific first and evaluated per line, not per file.
    # See .DESCRIPTION for why the ordering matters.
    $patterns = @(
        @('Bracketed', '^\s*#{1,6}\s*\[(\d{4}\.\d{2}\.\d{2}\.\d{1,6})\]'),
        @('Bare',      '^\s*#{1,6}\s*v?(\d{4}\.\d{2}\.\d{2}\.\d{1,6})(?:\s|$)'),
        @('Loose',     '^\s*#{1,6}\s.{0,40}?\[?(\d{4}\.\d{2}\.\d{2}\.\d{1,6})\]?')
    )

    $index = -1
    foreach ($file in $candidates) {
        $index++
        if (-not (Test-Path -Path $file)) { continue }

        $reader = $null
        try {
            if ($canLog) { Write-Log -Severity Verbose -Message "Attempting ChangelogParse on '$file'" }

            $reader = New-Object System.IO.StreamReader -ArgumentList $file
            $lineNo = 0
            while (-not $reader.EndOfStream) {
                $line = $reader.ReadLine()
                $lineNo++

                foreach ($tier in $patterns) {
                    if ($line -match $tier[1]) {
                        $result.Found       = $true
                        $result.Version     = $Matches[1]
                        $result.Source      = $file
                        $result.ProjectRoot = $roots[$index]
                        $result.LineNumber  = $lineNo
                        $result.Format      = $tier[0]
                        break
                    }
                }
                if ($result.Found) { break }
            }

            if ($result.Found -and $canLog) {
                Write-Log -Severity Verbose -Message "ChangelogParse succeeded on '$file' -> $($result.Version) ($($result.Format), line $($result.LineNumber))"
            }
            elseif (-not $result.Found -and $canLog) {
                Write-Log -Severity Verbose -Message "ChangelogParse found no version stamp in '$file'"
            }
        }
        catch {
            $result.Reason = "ReadError on '$file': $($_.Exception.GetType().Name): $($_.Exception.Message)"
            if ($canLog) {
                Write-Log -Severity Warning -Message "ChangelogParse failed on '$file': $($_.Exception.GetType().Name) at line $($MyInvocation.ScriptLineNumber): $($_.Exception.Message)"
            }
        }
        finally {
            if ($reader) { $reader.Close() }
        }

        if ($result.Found) { break }
    }

    # --- Resolve a symbolic link to the file it actually points at. Best-effort: the Target
    # --- property does not exist under PowerShell 2.0, so it is probed rather than assumed.
    if ($result.Found) {
        $result.RealSource = $result.Source
        $srcItem = Get-Item -Path $result.Source -Force -ErrorAction SilentlyContinue
        if ($srcItem) {
            $targetProp = $srcItem.PSObject.Properties['Target']
            if ($targetProp -and $targetProp.Value) {
                $target = $targetProp.Value
                if ($target -is [array]) { $target = $target[0] }
                if (-not [string]::IsNullOrEmpty($target)) {
                    # A link target may be recorded relative to the link's own directory.
                    if ([System.IO.Path]::IsPathRooted($target)) {
                        $result.RealSource = $target
                    }
                    else {
                        $result.RealSource = Join-Path (Split-Path -Parent $result.Source) $target
                    }
                }
            }
        }
    }

    if ($result.Found) {
        $result.Reason = $null
    }
    elseif ([string]::IsNullOrEmpty($result.Reason)) {
        if ($candidates.Count -eq 0) {
            $result.Reason = 'NoCandidatePaths'
        }
        else {
            $result.Reason = "NoVersionFound after probing $($candidates.Count) path(s) up from '$Path' (anchor: $($result.Anchor))"
        }
    }

    return $result
}
