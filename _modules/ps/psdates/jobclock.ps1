# utc clock text for runtime job identifiers, not persisted dates. same behavior as pydates.job_clock

function Get-UtcNow {
    return [datetime]::UtcNow
}

<#
.SYNOPSIS
Returns the current UTC clock as filename-safe YYYY-MM-DDTHH-MM-SS-mmm.
#>
function Get-UtcBackupTimestamp {
    [CmdletBinding()]
    param()

    return (Get-UtcNow).ToString("yyyy-MM-dd'T'HH-mm-ss-fff", [System.Globalization.CultureInfo]::InvariantCulture)
}

<#
.SYNOPSIS
Returns the current UTC clock as YYYYmmddHHMMSS. Calls within one second may match.
#>
function Get-UtcJobTimestamp {
    [CmdletBinding()]
    param()

    return (Get-UtcNow).ToString('yyyyMMddHHmmss', [System.Globalization.CultureInfo]::InvariantCulture)
}
