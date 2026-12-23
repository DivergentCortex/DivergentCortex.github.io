# runtime epoch clock and local reset-time arithmetic, not persisted dates. same behavior as pydates.reset_clock

function Get-ClockMillisecond {
    return [System.DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
}

# the 24 hour value, or nothing after reporting a wrong type or an out of range part
function Get-ClockHour {
    param($Hour, $Minute, $Meridiem, $Caller)

    if (-not (Test-IntegerValue -Value $Hour)) {
        Write-DateError -Caller $Caller -Message "hour must be an integer, got '$Hour'" -Target $Hour
        return
    }
    if (-not (Test-IntegerValue -Value $Minute)) {
        Write-DateError -Caller $Caller -Message "minute must be an integer, got '$Minute'" -Target $Minute
        return
    }
    if ($Minute -lt 0 -or $Minute -gt 59) {
        Write-DateError -Caller $Caller -Message "minute must be 0-59, got $Minute" -Target $Minute -Range
        return
    }
    if ($null -eq $Meridiem) {
        if ($Hour -lt 0 -or $Hour -gt 23) {
            Write-DateError -Caller $Caller -Message "hour must be 0-23 without a meridiem, got $Hour" -Target $Hour -Range
            return
        }
        return [int]$Hour
    }
    if ($Meridiem -isnot [string]) {
        Write-DateError -Caller $Caller -Message "meridiem must be a string or null, got '$Meridiem'" -Target $Meridiem
        return
    }
    $lowered = $Meridiem.ToLowerInvariant()
    if ($lowered -cne 'am' -and $lowered -cne 'pm') {
        Write-DateError -Caller $Caller -Message "meridiem must be 'am', 'pm' or null, got '$Meridiem'" -Target $Meridiem -Range
        return
    }
    if ($Hour -lt 1 -or $Hour -gt 12) {
        Write-DateError -Caller $Caller -Message "hour must be 1-12 with a meridiem, got $Hour" -Target $Hour -Range
        return
    }
    $hour24 = [int]$Hour % 12
    if ($lowered -ceq 'pm') { $hour24 += 12 }
    return $hour24
}

<#
.SYNOPSIS
Returns the current time as integer epoch milliseconds.
#>
function Get-EpochMillisecond {
    [CmdletBinding()]
    param()

    return Get-ClockMillisecond
}

<#
.SYNOPSIS
Returns now minus start in integer milliseconds, negative when start is later.
#>
function Get-ElapsedMillisecond {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, Position = 0)][double]$StartEpochMillisecond,
        [Parameter(Position = 1)][AllowNull()][Nullable[double]]$NowEpochMillisecond
    )

    $now = if ($null -eq $NowEpochMillisecond) { Get-ClockMillisecond } else { [long][Math]::Truncate([double]$NowEpochMillisecond) }
    return $now - [long][Math]::Truncate($StartEpochMillisecond)
}

<#
.SYNOPSIS
Returns epoch milliseconds of the next local wall-clock hour:minute strictly after now.
.DESCRIPTION
A target at or before now rolls forward one calendar day on the local wall clock, not by
adding 24 hours. Meridiem is 'am' or 'pm' with hour 1-12, or $null with hour 0-23.
#>
function Get-NextLocalClockEpochMillisecond {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][object]$Hour,
        [Parameter(Position = 1)][AllowNull()][object]$Minute,
        [Parameter(Position = 2)][AllowNull()][AllowEmptyString()][object]$Meridiem,
        [Parameter(Position = 3)][AllowNull()][Nullable[double]]$NowEpochMillisecond
    )

    $hour24 = Get-ClockHour -Hour $Hour -Minute $Minute -Meridiem $Meridiem -Caller $PSCmdlet
    if ($null -eq $hour24) { return }
    $now = if ($null -eq $NowEpochMillisecond) { Get-ClockMillisecond } else { [long][Math]::Truncate([double]$NowEpochMillisecond) }
    $localNow = [System.TimeZoneInfo]::ConvertTime([System.DateTimeOffset]::FromUnixTimeMilliseconds($now), [System.TimeZoneInfo]::Local)
    $wall = $localNow.DateTime.Date.AddHours($hour24).AddMinutes([int]$Minute)
    $target = (Get-WallInstant -Wall $wall).ToUnixTimeMilliseconds()
    if ($target -le $now) { $target = (Get-WallInstant -Wall $wall.AddDays(1)).ToUnixTimeMilliseconds() }
    return $target
}
