# lexical path text, no filesystem access, matching pypaths

$script:PathSeparatorText = [string][System.IO.Path]::DirectorySeparatorChar
$script:OnWindows = $script:PathSeparatorText -eq '\'
$script:PathComparison = if ($script:OnWindows) { [System.StringComparison]::OrdinalIgnoreCase } else { [System.StringComparison]::Ordinal }

# report a refused input or a failed lookup as a non-terminating error on the calling function
function Write-PathError {
    param($Caller, [System.Exception]$Exception, [string]$ErrorId, [System.Management.Automation.ErrorCategory]$Category, $Target)

    $Caller.WriteError([System.Management.Automation.ErrorRecord]::new($Exception, $ErrorId, $Category, $Target))
}

function Write-PathArgumentError {
    param($Caller, [string]$Message, $Target)

    Write-PathError -Caller $Caller -Exception ([System.ArgumentException]::new($Message)) -ErrorId 'InvalidPath' -Category InvalidArgument -Target $Target
}

function Write-PathRangeError {
    param($Caller, [string]$Message, $Target)

    Write-PathError -Caller $Caller -Exception ([System.ArgumentOutOfRangeException]::new($null, $Message)) -ErrorId 'PathOutOfRange' -Category InvalidData -Target $Target
}

# blank is refused, but surrounding whitespace is part of a filename and is kept
function Get-CheckedText {
    param($Value, $Caller, [string]$Label = 'Path')

    if ($null -eq $Value -or [string]::IsNullOrWhiteSpace([string]$Value)) {
        Write-PathArgumentError -Caller $Caller -Message "$Label cannot be empty." -Target $Value
        return
    }
    return [string]$Value
}

# checked text with both separators turned into the native one
function Get-NativeText {
    param($Value, $Caller)

    $text = Get-CheckedText -Value $Value -Caller $Caller
    if ($null -eq $text) { return }
    return $text.Replace('\', $script:PathSeparatorText).Replace('/', $script:PathSeparatorText)
}

# the root prefix of a path. posix keeps exactly two leading slashes and folds three or more into one
function Get-PathRootText {
    param([string]$Text)

    if (-not $Text) { return '' }
    if ($script:OnWindows) { return [string][System.IO.Path]::GetPathRoot($Text) }
    if ($Text.StartsWith('//', [System.StringComparison]::Ordinal) -and -not $Text.StartsWith('///', [System.StringComparison]::Ordinal)) { return '//' }
    if ($Text.StartsWith('/', [System.StringComparison]::Ordinal)) { return '/' }
    return ''
}

function Test-AbsoluteText {
    param([string]$Text)

    if ($script:OnWindows) { return [System.IO.Path]::IsPathRooted($Text) }
    return $Text.StartsWith('/', [System.StringComparison]::Ordinal)
}

# collapse separators, "." and ".." without touching disk, as os.path.normpath does
function Get-NormalizedText {
    param([string]$Text)

    if ($script:OnWindows) { $Text = $Text.Replace('/', '\') }
    $separator = $script:PathSeparatorText
    $root = Get-PathRootText -Text $Text
    $rest = if ($Text.Length -gt $root.Length) { $Text.Substring($root.Length) } else { '' }
    $isShare = $script:OnWindows -and $root.StartsWith('\\', [System.StringComparison]::Ordinal)
    $rooted = $isShare -or ($root.Length -gt 0 -and $root.EndsWith($separator, [System.StringComparison]::Ordinal))

    $segments = [System.Collections.Generic.List[string]]::new()
    foreach ($part in $rest.Split([char]$separator)) {
        if ($part -ceq '' -or $part -ceq '.') { continue }
        if ($part -cne '..') { $segments.Add($part); continue }
        if ($segments.Count -gt 0 -and $segments[$segments.Count - 1] -cne '..') { $segments.RemoveAt($segments.Count - 1) }
        elseif (-not $rooted) { $segments.Add('..') }
    }

    $body = $segments -join $separator
    if ($isShare -and $body -and -not $root.EndsWith($separator, [System.StringComparison]::Ordinal)) { $root += $separator }
    $result = $root + $body
    if ($result) { return $result }
    return '.'
}

# os.path.join: an absolute later part restarts the path
function Join-RawText {
    param([string[]]$Parts)

    $result = $Parts[0]
    for ($index = 1; $index -lt $Parts.Count; $index++) {
        $next = $Parts[$index]
        $restart = $next.StartsWith($script:PathSeparatorText, [System.StringComparison]::Ordinal)
        if ($script:OnWindows) {
            $nextRoot = Get-PathRootText -Text $next
            $nextDrive = $nextRoot.TrimEnd('\')
            $drive = (Get-PathRootText -Text $result).TrimEnd('\')
            if ($nextDrive -and ($nextRoot.EndsWith('\') -or $nextRoot.StartsWith('\\') -or $nextDrive -ne $drive)) {
                $result = $next
                continue
            }
            if ($nextDrive) { $next = $next.Substring($nextRoot.Length) }
            elseif ($restart) { $result = $drive + $next; continue }
        }
        elseif ($restart) {
            $result = $next
            continue
        }
        if ($result.Length -eq 0 -or $result.EndsWith($script:PathSeparatorText, [System.StringComparison]::Ordinal)) { $result += $next }
        else { $result += $script:PathSeparatorText + $next }
    }
    return $result
}

# native text of every part, or nothing when one is refused
function Get-NativePartList {
    param([object[]]$Part, $Caller, [string]$Operation)

    if ($null -eq $Part -or $Part.Count -eq 0) {
        Write-PathArgumentError -Caller $Caller -Message "$Operation requires at least one path part." -Target $null
        return
    }
    $texts = [System.Collections.Generic.List[string]]::new()
    foreach ($item in $Part) {
        $text = Get-NativeText -Value $item -Caller $Caller
        if ($null -eq $text) { return }
        $texts.Add($text)
    }
    return , $texts.ToArray()
}

<#
.SYNOPSIS
Normalizes a path without touching disk. Matches pypaths.normalize_path.
#>
function ConvertTo-NormalizedPath {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Path)

    $text = Get-NativeText -Value $Path -Caller $PSCmdlet
    if ($null -eq $text) { return }
    return Get-NormalizedText -Text $text
}

<#
.SYNOPSIS
Joins parts and normalizes. A later absolute part restarts the path, so this is not a containment check.
#>
function Join-NormalizedPath {
    [CmdletBinding()]
    param([Parameter(ValueFromRemainingArguments)][AllowNull()][AllowEmptyString()][object[]]$Part)

    $texts = Get-NativePartList -Part $Part -Caller $PSCmdlet -Operation 'Join-NormalizedPath'
    if ($null -eq $texts) { return }
    return Get-NormalizedText -Text (Join-RawText -Parts $texts)
}

<#
.SYNOPSIS
Returns the canonical form of a relative name that must stay under some root.
#>
function ConvertTo-RelativeName {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Value)

    if ($Value -isnot [string]) {
        Write-PathArgumentError -Caller $PSCmdlet -Message 'Relative name must be a string.' -Target $Value
        return
    }
    if ([string]::IsNullOrWhiteSpace($Value)) {
        Write-PathArgumentError -Caller $PSCmdlet -Message 'Relative name cannot be empty.' -Target $Value
        return
    }
    if ($Value.IndexOf([char]0) -ge 0) {
        Write-PathArgumentError -Caller $PSCmdlet -Message 'Relative name cannot contain a NUL character.' -Target $Value
        return
    }
    $unified = $Value.Replace('\', '/')
    $segments = @($unified.Split([char]'/') | Where-Object { $_ -cne '' -and $_ -cne '.' })
    $drive = $unified -cmatch '^[A-Za-z]:'
    if ($unified.StartsWith('/', [System.StringComparison]::Ordinal) -or $drive -or $segments -ccontains '..' -or $segments.Count -eq 0) {
        Write-PathRangeError -Caller $PSCmdlet -Message "Relative name must stay under its root: '$Value'" -Target $Value
        return
    }
    return $segments -join '/'
}

<#
.SYNOPSIS
Returns the final component of a path under native rules, without touching disk.
#>
function Get-LeafName {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Path)

    if ($Path -isnot [string] -and $Path -isnot [System.IO.FileSystemInfo]) {
        Write-PathArgumentError -Caller $PSCmdlet -Message 'Path must be a string or a file system item.' -Target $Path
        return
    }
    $text = if ($Path -is [string]) { $Path } else { $Path.FullName }
    if ($script:OnWindows) { $text = $text.Replace('/', '\') }
    $root = Get-PathRootText -Text $text
    $rest = if ($text.Length -gt $root.Length) { $text.Substring($root.Length) } else { '' }
    $segments = @($rest.Split([char]$script:PathSeparatorText) | Where-Object { $_ -cne '' -and $_ -cne '.' })
    if ($segments.Count -eq 0) { return '' }
    return $segments[$segments.Count - 1]
}

<#
.SYNOPSIS
Maps an absolute strict descendant to a native project-relative path, or returns $null. Not a containment check.
#>
function Get-ProjectRelativePath {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, Position = 0)][AllowEmptyString()][string]$Target,
        [Parameter(Mandatory, Position = 1)][AllowEmptyString()][string]$ProjectRoot
    )

    $normalizedTarget = Get-NormalizedText -Text $Target
    $normalizedRoot = Get-NormalizedText -Text $ProjectRoot
    if (-not (Test-AbsoluteText -Text $normalizedTarget) -or -not (Test-AbsoluteText -Text $normalizedRoot)) { return $null }

    $targetParts = $normalizedTarget.Split([char[]]$script:PathSeparatorText, [System.StringSplitOptions]::RemoveEmptyEntries)
    $rootParts = $normalizedRoot.Split([char[]]$script:PathSeparatorText, [System.StringSplitOptions]::RemoveEmptyEntries)
    if ($targetParts.Count -le $rootParts.Count) { return $null }
    for ($index = 0; $index -lt $rootParts.Count; $index++) {
        if (-not [string]::Equals($targetParts[$index], $rootParts[$index], $script:PathComparison)) { return $null }
    }
    return $targetParts[$rootParts.Count..($targetParts.Count - 1)] -join $script:PathSeparatorText
}

<#
.SYNOPSIS
Joins path entries with the native delimiter into one path-list string, keeping each entry as given.
#>
function Join-PathList {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][AllowEmptyCollection()][object]$Entry)

    if ($null -eq $Entry -or $Entry -is [string] -or $Entry -is [System.IO.FileSystemInfo]) {
        Write-PathArgumentError -Caller $PSCmdlet -Message 'Entries must be a list of paths, not a single path or string.' -Target $Entry
        return
    }
    $delimiter = [string][System.IO.Path]::PathSeparator
    $parts = [System.Collections.Generic.List[string]]::new()
    foreach ($item in $Entry) {
        if ($item -isnot [string] -and $item -isnot [System.IO.FileSystemInfo]) {
            Write-PathArgumentError -Caller $PSCmdlet -Message 'Path list entry must be a string or a file system item.' -Target $item
            return
        }
        $text = if ($item -is [string]) { $item } else { $item.FullName }
        if ([string]::IsNullOrWhiteSpace($text)) {
            Write-PathArgumentError -Caller $PSCmdlet -Message 'Path list entry cannot be empty.' -Target $item
            return
        }
        if ($text.Contains($delimiter)) {
            Write-PathRangeError -Caller $PSCmdlet -Message "Path list entry contains the delimiter '$delimiter': '$text'" -Target $item
            return
        }
        if ($text.IndexOf([char]0) -ge 0) {
            Write-PathRangeError -Caller $PSCmdlet -Message 'Path list entry contains a NUL character.' -Target $item
            return
        }
        $parts.Add($text)
    }
    return $parts -join $delimiter
}
