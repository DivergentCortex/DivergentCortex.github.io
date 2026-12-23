# project root resolution from filesystem indicators, or a registry the caller supplies.
# mirrors py/pypaths/project_root.py

$script:ProjectPathsFile = 'project_paths.ps1'
$script:ModulesLinkName = '_modules'
$script:LinkedDocumentNames = @('README.md', 'CHANGELOG.md')
$script:DocsFolderName = 'docs'
# the modules link must outweigh the other three indicators combined
$script:ModulesWeight = $script:LinkedDocumentNames.Count + 2
$script:MinimumEvidence = 2
$script:LoadedProjectPaths = [System.Collections.Generic.Dictionary[string, object]]::new([System.StringComparer]::Ordinal)

function Get-RootIndicator {
    param([string]$Folder)

    $found = [System.Collections.Generic.List[string]]::new()
    $modules = Join-RawText -Parts @($Folder, $script:ModulesLinkName)
    # a link whose target is absent on this machine still marks the root
    if ($null -ne (Get-LinkTarget -Path $modules) -or [System.IO.Directory]::Exists($modules) -or [System.IO.File]::Exists($modules)) {
        $found.Add($script:ModulesLinkName)
    }
    foreach ($name in $script:LinkedDocumentNames) {
        if ($null -ne (Get-LinkTarget -Path (Join-RawText -Parts @($Folder, $name)))) { $found.Add($name) }
    }
    if ([System.IO.Directory]::Exists((Join-RawText -Parts @($Folder, $script:DocsFolderName)))) { $found.Add($script:DocsFolderName) }
    return , $found.ToArray()
}

# "~" and "~/..." become the home folder. "~name" is left as written
function Expand-HomeText {
    param([string]$Text)

    if ($Text -cne '~' -and -not $Text.StartsWith('~/', [System.StringComparison]::Ordinal) -and -not ($script:OnWindows -and $Text.StartsWith('~\', [System.StringComparison]::Ordinal))) {
        return $Text
    }
    $homeFolder = if ($env:HOME) { $env:HOME } else { [System.Environment]::GetFolderPath('UserProfile') }
    return $homeFolder + $Text.Substring(1)
}

function Get-StartDirectory {
    param($Start, [string]$CallingScript, $Caller)

    if ($null -eq $Start) {
        $candidate = $CallingScript
        if (-not $candidate -or -not ([System.IO.File]::Exists($candidate) -or [System.IO.Directory]::Exists($candidate))) {
            $candidate = Get-CurrentLocationText
        }
    }
    else {
        $text = Get-CheckedText -Value $Start -Caller $Caller
        if ($null -eq $text) { return }
        $candidate = Expand-HomeText -Text $text
    }
    $absolute = Get-AbsoluteText -Text $candidate
    if ([System.IO.Directory]::Exists($absolute)) { return $absolute }
    return Get-ParentText -Path $absolute
}

# slug and registered path for each usable entry. an unreadable or malformed registry lists nothing
function Get-RegisteredPath {
    param([string]$RegistryFile)

    try {
        $raw = [System.IO.File]::ReadAllText((Get-AbsoluteText -Text $RegistryFile))
        if (-not $raw.TrimStart().StartsWith('{', [System.StringComparison]::Ordinal)) { return }
        $document = ConvertFrom-Json -InputObject $raw -ErrorAction Stop
    }
    catch {
        return
    }
    foreach ($entry in $document.PSObject.Properties) {
        if ($entry.Value -isnot [System.Management.Automation.PSCustomObject]) { continue }
        $path = $entry.Value.path
        if ($path -isnot [string] -or [string]::IsNullOrWhiteSpace($path)) { continue }
        [pscustomobject]@{ Slug = $entry.Name; Path = Get-NormalizedText -Text (Expand-HomeText -Text $path.Trim()) }
    }
}

function Find-RegisteredRoot {
    param([string]$StartDirectory, [string]$RegistryFile)

    # real paths on both sides, so a project reached through a link still matches its entry
    $realStart = Get-RealText -Text $StartDirectory
    $best = $null
    $bestDepth = -1
    foreach ($registered in Get-RegisteredPath -RegistryFile $RegistryFile) {
        $realRegistered = Get-RealText -Text $registered.Path
        $prefix = $realRegistered.TrimEnd([char]$script:PathSeparatorText) + $script:PathSeparatorText
        if (-not [string]::Equals($realStart, $realRegistered, $script:PathComparison) -and -not $realStart.StartsWith($prefix, $script:PathComparison)) { continue }
        $depth = $realRegistered.Split([char[]]$script:PathSeparatorText, [System.StringSplitOptions]::RemoveEmptyEntries).Count
        if ($depth -gt $bestDepth) {
            $best = $registered
            $bestDepth = $depth
        }
    }
    if ($null -eq $best) { return }
    return [pscustomobject]@{ Path = $best.Path; Source = 'registry'; Slug = $best.Slug; Indicators = Get-RootIndicator -Folder $best.Path }
}

function Find-IndicatedRoot {
    param([string]$StartDirectory)

    $best = $null
    $bestScore = 0
    $folder = $StartDirectory
    while ($true) {
        $found = Get-RootIndicator -Folder $folder
        $score = 0
        foreach ($name in $found) { $score += if ($name -ceq $script:ModulesLinkName) { $script:ModulesWeight } else { 1 } }
        # strictly greater keeps the nearest folder on a tie
        if ($score -ge $script:MinimumEvidence -and $score -gt $bestScore) {
            $best = [pscustomobject]@{ Path = Get-NormalizedText -Text $folder; Source = 'indicators'; Slug = $null; Indicators = $found }
            $bestScore = $score
        }
        $parent = Get-ParentText -Path $folder
        if ($parent -ceq $folder) { break }
        $folder = $parent
    }
    return $best
}

function Find-ProjectRoot {
    param($Start, $Registry, [string]$CallingScript, $Caller)

    $startDirectory = Get-StartDirectory -Start $Start -CallingScript $CallingScript -Caller $Caller
    if ($null -eq $startDirectory) { return }
    $resolved = $null
    if ($null -ne $Registry) { $resolved = Find-RegisteredRoot -StartDirectory $startDirectory -RegistryFile (Expand-HomeText -Text ([string]$Registry)) }
    if ($null -eq $resolved) { $resolved = Find-IndicatedRoot -StartDirectory $startDirectory }
    if ($null -eq $resolved) {
        $message = "No project root found from '$startDirectory': no registered project contains it and no folder above it has a " +
            "$($script:ModulesLinkName) link or at least $($script:MinimumEvidence) of README.md link, CHANGELOG.md link and $($script:DocsFolderName)/."
        Write-PathError -Caller $Caller -Exception ([System.Collections.Generic.KeyNotFoundException]::new($message)) -ErrorId 'ProjectRootNotFound' -Category ObjectNotFound -Target $startDirectory
        return
    }
    return $resolved
}

<#
.SYNOPSIS
Resolves the root of the project containing Start and reports how it was found.
#>
function Resolve-ProjectRoot {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Start,
        [AllowNull()][object]$Registry
    )

    return Find-ProjectRoot -Start $Start -Registry $Registry -CallingScript $MyInvocation.PSCommandPath -Caller $PSCmdlet
}

<#
.SYNOPSIS
Returns the root path of the project containing Start.
#>
function Get-ProjectRoot {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Start,
        [AllowNull()][object]$Registry
    )

    $resolved = Find-ProjectRoot -Start $Start -Registry $Registry -CallingScript $MyInvocation.PSCommandPath -Caller $PSCmdlet
    if ($resolved) { return $resolved.Path }
}

<#
.SYNOPSIS
Returns the project_paths.ps1 of the project containing Start, run once per project, as an object
carrying the variables and functions that script defines.
#>
function Import-ProjectPaths {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Start,
        [AllowNull()][object]$Registry
    )

    $resolved = Find-ProjectRoot -Start $Start -Registry $Registry -CallingScript $MyInvocation.PSCommandPath -Caller $PSCmdlet
    if (-not $resolved) { return }
    $pathScript = Join-RawText -Parts @($resolved.Path, $script:ProjectPathsFile)
    $key = Get-RealText -Text $pathScript
    if ($script:LoadedProjectPaths.ContainsKey($key)) { return $script:LoadedProjectPaths[$key] }
    if (-not [System.IO.File]::Exists($pathScript)) {
        $message = "Project root '$($resolved.Path)' has no $($script:ProjectPathsFile). Each project defines its paths in that one file at its root."
        Write-PathError -Caller $PSCmdlet -Exception ([System.Collections.Generic.KeyNotFoundException]::new($message)) -ErrorId 'ProjectPathsNotFound' -Category ObjectNotFound -Target $pathScript
        return
    }
    # a module of its own, so one project's definitions never land in the caller's scope or another project's
    $loader = {
        param($ProjectPathScript)
        $namesBefore = @(Get-Variable -Scope 0 | ForEach-Object Name)
        . $ProjectPathScript
        $added = @(Get-Variable -Scope 0 | ForEach-Object Name | Where-Object { $namesBefore -notcontains $_ -and $_ -ne 'namesBefore' })
        Export-ModuleMember -Variable $added -Function *
    }
    try {
        $name = 'project_paths@' + $key.Replace('/', '.').Replace('\', '.')
        $loaded = New-Module -Name $name -ScriptBlock $loader -ArgumentList $pathScript -AsCustomObject -ErrorAction Stop
    }
    catch {
        Write-PathError -Caller $PSCmdlet -Exception $_.Exception -ErrorId 'ProjectPathsFailed' -Category InvalidOperation -Target $pathScript
        return
    }
    $script:LoadedProjectPaths[$key] = $loaded
    return $loaded
}
