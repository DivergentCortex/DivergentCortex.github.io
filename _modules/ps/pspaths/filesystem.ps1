# paths that need the filesystem: resolution, links, existence, module and script roots

function Get-CurrentLocationText {
    return $ExecutionContext.SessionState.Path.CurrentFileSystemLocation.ProviderPath
}

# relative paths resolve against the PowerShell location, not the process working directory
function Get-AbsoluteText {
    param([string]$Text)

    return Get-NormalizedText -Text (Join-RawText -Parts @((Get-CurrentLocationText), $Text))
}

function Get-ParentText {
    param([string]$Path)

    $parent = [System.IO.Path]::GetDirectoryName($Path)
    if ($null -eq $parent) { return $Path }
    if ($parent -ceq '') { return '.' }
    return $parent
}

# the target a symbolic link names, or nothing for anything that is not a link
function Get-LinkTarget {
    param([string]$Path)

    $item = [System.IO.FileInfo]::new($Path)
    if ($item.PSObject.Properties['LinkTarget']) { return $item.LinkTarget }
    $found = Get-Item -LiteralPath $Path -Force -ErrorAction Ignore
    if ($found -and $found.LinkType -eq 'SymbolicLink') { return @($found.Target)[0] }
}

# follow every link one component at a time, so ".." applies to where a link leads, as os.path.realpath does.
# a link that loops is kept as written and reported through Looped
function Resolve-LinkText {
    param([string]$Path)

    $separator = [char]$script:PathSeparatorText
    $root = Get-PathRootText -Text $Path
    $current = $root
    $looped = $false
    $comparer = if ($script:OnWindows) { [System.StringComparer]::OrdinalIgnoreCase } else { [System.StringComparer]::Ordinal }
    $seen = [System.Collections.Generic.Dictionary[string, object]]::new($comparer)
    $pending = [System.Collections.Generic.LinkedList[object]]::new()
    foreach ($part in $Path.Substring($root.Length).Split($separator)) { [void]$pending.AddLast($part) }

    while ($pending.Count -gt 0) {
        $part = $pending.First.Value
        $pending.RemoveFirst()
        if ($part -isnot [string]) {
            $seen[$part.Link] = $current
            continue
        }
        if ($part -ceq '' -or $part -ceq '.') { continue }
        if ($part -ceq '..') { $current = Get-ParentText -Path $current; continue }
        $candidate = Join-RawText -Parts @($current, $part)
        $target = Get-LinkTarget -Path $candidate
        if ($null -eq $target) { $current = $candidate; continue }
        if ($seen.ContainsKey($candidate)) {
            if ($null -ne $seen[$candidate]) { $current = $seen[$candidate] }
            else { $current = $candidate; $looped = $true }
            continue
        }
        $seen[$candidate] = $null
        if ($script:OnWindows) { $target = $target.Replace('/', '\') }
        $targetRoot = Get-PathRootText -Text $target
        if ($targetRoot) { $current = $targetRoot }
        [void]$pending.AddFirst([pscustomobject]@{ Link = $candidate })
        $pieces = $target.Substring($targetRoot.Length).Split($separator)
        for ($index = $pieces.Count - 1; $index -ge 0; $index--) { [void]$pending.AddFirst($pieces[$index]) }
    }
    return [pscustomobject]@{ Path = $current; Looped = $looped }
}

function Get-RealText {
    param([string]$Text)

    $resolved = Resolve-LinkText -Path (Join-RawText -Parts @((Get-CurrentLocationText), $Text))
    return Get-NormalizedText -Text $resolved.Path
}

<#
.SYNOPSIS
Joins parts and makes the result absolute and normalized. Links are not resolved.
#>
function Resolve-NormalizedPath {
    [CmdletBinding()]
    param([Parameter(ValueFromRemainingArguments)][AllowNull()][AllowEmptyString()][object[]]$Part)

    $texts = Get-NativePartList -Part $Part -Caller $PSCmdlet -Operation 'Resolve-NormalizedPath'
    if ($null -eq $texts) { return }
    return Get-AbsoluteText -Text (Join-RawText -Parts $texts)
}

<#
.SYNOPSIS
Joins parts and resolves every link. A path that does not exist resolves as far as it exists.
#>
function Get-RealPath {
    [CmdletBinding()]
    param([Parameter(ValueFromRemainingArguments)][AllowNull()][AllowEmptyString()][object[]]$Part)

    $texts = Get-NativePartList -Part $Part -Caller $PSCmdlet -Operation 'Get-RealPath'
    if ($null -eq $texts) { return }
    return Get-RealText -Text (Join-RawText -Parts $texts)
}

<#
.SYNOPSIS
Resolves Relative under Root and returns its real path, or $null unless it stays inside Root.
#>
function Get-ContainedRealPath {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Root,
        [Parameter(Position = 1)][AllowNull()][AllowEmptyString()][object]$Relative
    )

    $rootText = Get-NativeText -Value $Root -Caller $PSCmdlet
    if ($null -eq $rootText) { return }
    $realRoot = Get-RealText -Text $rootText
    $text = Get-NativeText -Value $Relative -Caller $PSCmdlet
    if ($null -eq $text) { return }
    if (Test-AbsoluteText -Text $text) { return $null }

    $current = $realRoot
    foreach ($part in $text.Split([char]$script:PathSeparatorText)) {
        if ($part -ceq '' -or $part -ceq '.') { continue }
        if ($part -ceq '..') { return $null }
        $current = Join-RawText -Parts @($current, $part)
        if ($null -ne (Get-LinkTarget -Path $current)) { return $null }
    }
    $resolved = Get-RealText -Text $current
    if ([string]::Equals($resolved, $realRoot, $script:PathComparison)) { return $resolved }
    $prefix = $realRoot.TrimEnd([char]$script:PathSeparatorText) + $script:PathSeparatorText
    if ($resolved.StartsWith($prefix, $script:PathComparison)) { return $resolved }
    return $null
}

<#
.SYNOPSIS
Resolves the links of an existing target. An absent one keeps its lexical absolute path.
#>
function Get-RealPathIfPresent {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Path)

    if ($Path -isnot [string] -or $Path.Length -eq 0) {
        Write-PathArgumentError -Caller $PSCmdlet -Message 'Path must be a non-empty string.' -Target $Path
        return
    }
    $absolute = Get-AbsoluteText -Text $Path
    $resolved = Resolve-LinkText -Path $absolute
    if ($resolved.Looped) {
        Write-PathError -Caller $PSCmdlet -Exception ([System.IO.IOException]::new("Too many levels of symbolic links: '$absolute'")) -ErrorId 'SymbolicLinkLoop' -Category InvalidOperation -Target $Path
        return
    }
    if ([System.IO.File]::Exists($resolved.Path) -or [System.IO.Directory]::Exists($resolved.Path)) { return $resolved.Path }
    return $absolute
}

# existence checks take the path as written: no separator translation and no lexical ".." collapsing
function Get-ProbeText {
    param($Path)

    if ($Path -isnot [string] -and $Path -isnot [System.IO.FileSystemInfo]) { return }
    $text = if ($Path -is [string]) { $Path } else { $Path.FullName }
    if ($text.Length -eq 0) { return }
    $trimmed = $text.TrimEnd([char]$script:PathSeparatorText)
    if ($trimmed.Length -eq 0) { $trimmed = $script:PathSeparatorText }
    if (Test-AbsoluteText -Text $trimmed) { return $trimmed }
    return Join-RawText -Parts @((Get-CurrentLocationText), $trimmed)
}

<#
.SYNOPSIS
True when the path is an existing file. Empty and non-path values answer false.
#>
function Test-FileExists {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Path)

    $probe = Get-ProbeText -Path $Path
    return [bool]($probe -and [System.IO.File]::Exists($probe))
}

<#
.SYNOPSIS
True when the path is an existing directory. Empty and non-path values answer false.
#>
function Test-DirectoryExists {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Path)

    $probe = Get-ProbeText -Path $Path
    return [bool]($probe -and [System.IO.Directory]::Exists($probe))
}

<#
.SYNOPSIS
Creates a directory and any missing ancestors and returns its resolved path.
#>
function Initialize-Directory {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Path)

    $text = Get-NativeText -Value $Path -Caller $PSCmdlet
    if ($null -eq $text) { return }
    $resolved = Get-AbsoluteText -Text $text
    try {
        [void][System.IO.Directory]::CreateDirectory($resolved)
    }
    catch {
        Write-PathError -Caller $PSCmdlet -Exception $_.Exception.GetBaseException() -ErrorId 'DirectoryCreateFailed' -Category WriteError -Target $resolved
        return
    }
    return $resolved
}

<#
.SYNOPSIS
Returns the directory of this module.
#>
function Get-ModuleRoot {
    [CmdletBinding()]
    param()

    return Get-RealText -Text $PSScriptRoot
}

<#
.SYNOPSIS
Puts the shared PowerShell module root first on PSModulePath and returns it.
#>
function Add-ModulePath {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$ModuleName)

    $moduleRoot = Get-ParentText -Path (Get-RealText -Text $PSScriptRoot)
    if ($null -ne $ModuleName) {
        $name = Get-CheckedText -Value $ModuleName -Caller $PSCmdlet -Label 'Module name'
        if ($null -eq $name) { return }
        $name = $name.Trim()
        $folder = Join-RawText -Parts @($moduleRoot, $name)
        $manifest = Join-RawText -Parts @($folder, "$name.psd1")
        $loader = Join-RawText -Parts @($folder, "$name.psm1")
        if (-not ([System.IO.File]::Exists($manifest) -or [System.IO.File]::Exists($loader))) {
            Write-PathRangeError -Caller $PSCmdlet -Message "Unknown canonical PowerShell module: $name" -Target $ModuleName
            return
        }
    }
    $delimiter = [System.IO.Path]::PathSeparator
    $others = @(([string]$env:PSModulePath).Split($delimiter) | Where-Object { $_ -and $_ -cne $moduleRoot })
    $env:PSModulePath = (@($moduleRoot) + $others) -join $delimiter
    return $moduleRoot
}

<#
.SYNOPSIS
Returns the directory of a script, links resolved. Without a path it uses the calling script.
#>
function Get-ScriptRoot {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][object]$ScriptPath)

    if ($null -eq $ScriptPath) {
        $candidate = if ($MyInvocation.PSCommandPath) { $MyInvocation.PSCommandPath } else { Join-RawText -Parts @($PSScriptRoot, 'filesystem.ps1') }
    }
    else {
        $candidate = Get-CheckedText -Value $ScriptPath -Caller $PSCmdlet
        if ($null -eq $candidate) { return }
    }
    return Get-ParentText -Path (Get-RealText -Text $candidate)
}
