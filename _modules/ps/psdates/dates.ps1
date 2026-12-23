# ingestion-time date helpers, the same behavior as py/pydates

# the one input grammar of every language. ascii digits, us order for the year-last forms,
# and a time and offset only after a date
$script:DateText = [regex]::new(
    '\A(?:(?<year>[0-9]{4})(?<sep>[-/])(?<month>[0-9]{1,2})\k<sep>(?<day>[0-9]{1,2})' +
    '|(?<month>[0-9]{1,2})(?<ussep>[-/])(?<day>[0-9]{1,2})\k<ussep>(?<year>[0-9]{4})' +
    '|(?<compact>[0-9]{8}))' +
    '(?:[Tt ](?<hour>[0-9]{1,2}):(?<minute>[0-9]{2})(?::(?<second>[0-9]{2})(?:\.(?<fraction>[0-9]{1,9}))?)?' +
    '(?<offset>[Zz]|[+-][0-9]{2}(?::?[0-9]{2})?)?)?\z')
$script:IsoDateText = [regex]::new('\A([0-9]{4})-([0-9]{2})-([0-9]{2})\z')
$script:DateWhitespace = [char[]]" `t`r`n`f`v"
# zone conversion overflows in the first and last representable years
$script:FirstYear = 2
$script:LastYear = 9998

# a refused input is an ArgumentException, a result out of range an ArgumentOutOfRangeException
function Write-DateError {
    param($Caller, [string]$Message, $Target, [switch]$Range)

    $exception = if ($Range) { [System.ArgumentOutOfRangeException]::new($null, $Message) } else { [System.ArgumentException]::new($Message) }
    $errorId = if ($Range) { 'DateOutOfRange' } else { 'InvalidDate' }
    $category = if ($Range) { [System.Management.Automation.ErrorCategory]::InvalidData } else { [System.Management.Automation.ErrorCategory]::InvalidArgument }
    $Caller.WriteError([System.Management.Automation.ErrorRecord]::new($exception, $errorId, $category, $Target))
}

function Test-IntegerValue {
    param($Value)

    return $Value -is [int] -or $Value -is [long] -or $Value -is [byte] -or $Value -is [sbyte] -or $Value -is [int16] -or
        $Value -is [uint16] -or $Value -is [uint32] -or $Value -is [uint64] -or $Value -is [bigint]
}

# the instant of a local wall-clock time. a skipped time moves forward, a repeated one takes the earlier instant
function Get-WallInstant {
    param([datetime]$Wall)

    $Wall = [datetime]::SpecifyKind($Wall, [System.DateTimeKind]::Unspecified)
    $zone = [System.TimeZoneInfo]::Local
    if ($zone.IsAmbiguousTime($Wall)) { $offset = @($zone.GetAmbiguousTimeOffsets($Wall) | Sort-Object -Descending)[0] }
    elseif ($zone.IsInvalidTime($Wall)) { $offset = $zone.GetUtcOffset($Wall.AddDays(-1)) }
    else { $offset = $zone.GetUtcOffset($Wall) }
    return [System.DateTimeOffset]::new($Wall.Ticks - $offset.Ticks, [System.TimeSpan]::Zero)
}

# the instant a date string names, or nothing when it is outside the grammar
function ConvertFrom-DateText {
    param([string]$Text)

    $match = $script:DateText.Match($Text)
    if (-not $match.Success) { return }
    $compact = $match.Groups['compact'].Value
    if ($compact) {
        $year = [int]$compact.Substring(0, 4)
        $month = [int]$compact.Substring(4, 2)
        $day = [int]$compact.Substring(6, 2)
    }
    else {
        $year = [int]$match.Groups['year'].Value
        $month = [int]$match.Groups['month'].Value
        $day = [int]$match.Groups['day'].Value
    }
    if ($year -lt $script:FirstYear -or $year -gt $script:LastYear) { return }
    $hour = if ($match.Groups['hour'].Success) { [int]$match.Groups['hour'].Value } else { 0 }
    $minute = if ($match.Groups['minute'].Success) { [int]$match.Groups['minute'].Value } else { 0 }
    $second = if ($match.Groups['second'].Success) { [int]$match.Groups['second'].Value } else { 0 }
    if ($month -lt 1 -or $month -gt 12 -or $day -lt 1 -or $day -gt [datetime]::DaysInMonth($year, $month)) { return }
    if ($hour -gt 23 -or $minute -gt 59 -or $second -gt 59) { return }
    $fraction = $match.Groups['fraction'].Value
    $microseconds = if ($fraction) { [long]$fraction.PadRight(6, [char]'0').Substring(0, 6) } else { 0L }
    $wall = [datetime]::new($year, $month, $day, $hour, $minute, $second).AddTicks($microseconds * 10)

    $offset = $match.Groups['offset'].Value
    if (-not $offset) { return Get-WallInstant -Wall $wall }
    $shift = [System.TimeSpan]::Zero
    if ($offset -cne 'Z' -and $offset -cne 'z') {
        $digits = $offset.Substring(1).Replace(':', '')
        $hours = [int]$digits.Substring(0, 2)
        $minutes = if ($digits.Length -gt 2) { [int]$digits.Substring(2) } else { 0 }
        if ($hours -gt 23 -or $minutes -gt 59) { return }
        $shift = [System.TimeSpan]::new($hours, $minutes, 0)
        if ($offset[0] -eq [char]'-') { $shift = $shift.Negate() }
    }
    # DateTimeOffset caps offsets at 14 hours, so the offset is applied to the ticks
    return [System.DateTimeOffset]::new($wall.Ticks - $shift.Ticks, [System.TimeSpan]::Zero)
}

# the local DateTimeOffset for a supported value, or nothing after reporting why it was refused
function Get-LocalInstant {
    param($Value, $Caller)

    if ($Value -is [System.Management.Automation.PSObject]) { $Value = $Value.PSObject.BaseObject }
    if ($null -eq $Value) {
        Write-DateError -Caller $Caller -Message 'Date value cannot be None.' -Target $Value
        return
    }
    $instant = $null
    try {
        if ($Value -is [string]) {
            $text = $Value.Trim($script:DateWhitespace)
            if (-not $text) {
                Write-DateError -Caller $Caller -Message 'Date value cannot be empty.' -Target $Value
                return
            }
            $instant = ConvertFrom-DateText -Text $text
        }
        elseif ($Value -is [System.DateTimeOffset]) { $instant = $Value }
        elseif ($Value -is [datetime]) {
            $instant = if ($Value.Kind -eq [System.DateTimeKind]::Unspecified) { Get-WallInstant -Wall $Value } else { [System.DateTimeOffset]::new($Value) }
        }
        elseif ($Value.GetType().FullName -eq 'System.DateOnly') {
            $instant = Get-WallInstant -Wall ([datetime]::new($Value.Year, $Value.Month, $Value.Day))
        }
        elseif ((Test-IntegerValue -Value $Value) -or $Value -is [double] -or $Value -is [single] -or $Value -is [decimal]) {
            $seconds = [double]$Value
            if (-not [double]::IsNaN($seconds) -and $seconds -ge -62135596800 -and $seconds -le 253402300799) {
                $ticks = [datetime]::new(1970, 1, 1).Ticks + [long][Math]::Floor($seconds * 1000000) * 10
                $instant = [System.DateTimeOffset]::new($ticks, [System.TimeSpan]::Zero)
            }
        }
        else {
            Write-DateError -Caller $Caller -Message "Unsupported date type: $($Value.GetType().Name)" -Target $Value
            return
        }
        if ($null -ne $instant) { $instant = [System.TimeZoneInfo]::ConvertTime($instant, [System.TimeZoneInfo]::Local) }
    }
    catch [System.ArgumentException] {
        # .NET refuses an instant outside years 0001 to 9999, reported below like any other refused value
        $instant = $null
    }
    if ($null -eq $instant -or $instant.Year -lt $script:FirstYear -or $instant.Year -gt $script:LastYear) {
        Write-DateError -Caller $Caller -Message "Unsupported date value: $Value" -Target $Value
        return
    }
    return $instant
}

function Get-DateText {
    param([System.DateTimeOffset]$Instant, [string]$Pattern)

    return $Instant.ToString($Pattern, [System.Globalization.CultureInfo]::InvariantCulture)
}

<#
.SYNOPSIS
Converts a date, epoch-seconds number or date string to a local DateTimeOffset. Matches pydates.coerce_date.
#>
function ConvertTo-LocalDateTime {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][AllowEmptyCollection()][object]$Value)

    $instant = Get-LocalInstant -Value $Value -Caller $PSCmdlet
    if ($null -ne $instant) { return $instant }
}

<#
.SYNOPSIS
Formats a value as local YYYY-MM-DD.
#>
function Format-LocalDate {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][AllowEmptyCollection()][object]$Value)

    $instant = Get-LocalInstant -Value $Value -Caller $PSCmdlet
    if ($null -ne $instant) { return Get-DateText -Instant $instant -Pattern 'yyyy-MM-dd' }
}

<#
.SYNOPSIS
Formats a value as local YYYY-MM-DD HH:MM:SS.
#>
function Format-LocalDateTime {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][AllowEmptyCollection()][object]$Value)

    $instant = Get-LocalInstant -Value $Value -Caller $PSCmdlet
    if ($null -ne $instant) { return Get-DateText -Instant $instant -Pattern 'yyyy-MM-dd HH:mm:ss' }
}

<#
.SYNOPSIS
Returns the ingestion envelope for an inbound value. Matches pydates.normalize_ingestion_date.
#>
function ConvertTo-IngestionDate {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][AllowEmptyString()][AllowEmptyCollection()][object]$Value)

    $instant = Get-LocalInstant -Value $Value -Caller $PSCmdlet
    if ($null -eq $instant) { return }
    $base = if ($Value -is [System.Management.Automation.PSObject]) { $Value.PSObject.BaseObject } else { $Value }
    $sourceType = if ($base -is [string]) { 'string' }
    elseif ($base -is [datetime] -or $base -is [System.DateTimeOffset]) { 'datetime' }
    elseif ($base.GetType().FullName -eq 'System.DateOnly') { 'date' }
    else { 'epoch-seconds' }
    return [ordered]@{
        original       = $Value
        source_type    = $sourceType
        datetime       = $instant
        local_date     = Get-DateText -Instant $instant -Pattern 'yyyy-MM-dd'
        local_datetime = Get-DateText -Instant $instant -Pattern 'yyyy-MM-dd HH:mm:ss'
    }
}

<#
.SYNOPSIS
Returns the YYYY-MM-DD date a number of calendar days after another, with no clock or time zone.
#>
function Add-LocalDateDay {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][AllowEmptyString()][object]$Value,
        [Parameter(Position = 1)][AllowNull()][object]$Days
    )

    $match = if ($Value -is [string]) { $script:IsoDateText.Match($Value) } else { $null }
    if ($null -eq $match -or -not $match.Success) {
        Write-DateError -Caller $PSCmdlet -Message "Date must be YYYY-MM-DD text, got '$Value'" -Target $Value
        return
    }
    if (-not (Test-IntegerValue -Value $Days)) {
        Write-DateError -Caller $PSCmdlet -Message "days must be an integer, got '$Days'" -Target $Days
        return
    }
    try { $start = [datetime]::new([int]$match.Groups[1].Value, [int]$match.Groups[2].Value, [int]$match.Groups[3].Value) }
    catch [System.ArgumentException] {
        Write-DateError -Caller $PSCmdlet -Message "Unsupported date value: $Value" -Target $Value
        return
    }
    $shifted = ($start - [datetime]::MinValue).Days + [bigint]$Days
    if ($shifted -lt 0 -or $shifted -gt ([datetime]::MaxValue - [datetime]::MinValue).Days) {
        Write-DateError -Caller $PSCmdlet -Message "Shifted date is out of range: $Value $Days days" -Target $Days -Range
        return
    }
    return [datetime]::MinValue.AddDays([double]$shifted).ToString('yyyy-MM-dd', [System.Globalization.CultureInfo]::InvariantCulture)
}
