# closed public error taxonomy, classification and safe reports, the same behavior as py/pyerrors

if (-not ('DivergentCortex.Errors.CortexError' -as [type])) {
    Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;

namespace DivergentCortex.Errors
{
    public static class Registry
    {
        public static readonly string[] Codes = {
            "invalid_parameter", "unauthenticated", "forbidden", "not_found", "method_not_allowed",
            "conflict", "dependency_unavailable", "timeout", "resource_exhausted", "internal_error" };

        private static readonly string[] Messages = {
            "Check parameter types and bounds.",
            "Authentication required; sign in and retry.",
            "Access denied; check your permissions.",
            "Resource not found; check the requested identifier.",
            "Method not allowed; check the operation contract.",
            "Operation conflicts with current state; refresh and retry.",
            "Dependency unavailable; retry or check the service log.",
            "Operation timed out; retry or check the service log.",
            "Resource limit reached; reduce the request or check the service log.",
            "Operation failed; check the service log." };

        private static readonly int[] Statuses = { 422, 401, 403, 404, 405, 409, 503, 504, 503, 500 };

        public static bool Contains(string code) { return Array.IndexOf(Codes, code) >= 0; }

        public static string Message(string code)
        {
            if (!Contains(code)) { throw new ArgumentException("Unknown error code."); }
            return Messages[Array.IndexOf(Codes, code)];
        }

        public static int Status(string code)
        {
            if (!Contains(code)) { throw new ArgumentException("Unknown error code."); }
            return Statuses[Array.IndexOf(Codes, code)];
        }
    }

    public class CortexError : Exception
    {
        // the registry code this instance classifies as; a value outside the registry fails closed
        public string ErrorCode;

        public CortexError() : this("internal_error") { }
        public CortexError(string code) : base(Registry.Message(code)) { ErrorCode = code; }
    }

    public class InvalidParameterError : CortexError { public InvalidParameterError() : base("invalid_parameter") { } }
    public class AuthenticationError : CortexError { public AuthenticationError() : base("unauthenticated") { } }
    public class PermissionDeniedError : CortexError { public PermissionDeniedError() : base("forbidden") { } }
    public class NotFoundError : CortexError { public NotFoundError() : base("not_found") { } }
    public class ConflictError : CortexError { public ConflictError() : base("conflict") { } }
    public class DependencyUnavailableError : CortexError { public DependencyUnavailableError() : base("dependency_unavailable") { } }
    public class OperationTimeoutError : CortexError { public OperationTimeoutError() : base("timeout") { } }
    public class ResourceExhaustedError : CortexError { public ResourceExhaustedError() : base("resource_exhausted") { } }
}
'@
}

# a refused input is a non-terminating ArgumentException
function Write-CortexRefusal {
    param($Caller, [string]$Message)

    $Caller.WriteError([System.Management.Automation.ErrorRecord]::new(
            [System.ArgumentException]::new($Message), 'NotClassifiable',
            [System.Management.Automation.ErrorCategory]::InvalidArgument, $null))
}

# the exception an error record or a wrapping invocation exception carries
function Get-CortexCause {
    param($Value)

    if ($Value -is [System.Management.Automation.ErrorRecord]) { $Value = $Value.Exception }
    while (($Value -is [System.Management.Automation.MethodInvocationException] -or
            $Value -is [System.Reflection.TargetInvocationException]) -and $null -ne $Value.InnerException) {
        $Value = $Value.InnerException
    }
    return $Value
}

# the registry code of an exception, or nothing for a value that is not an application error
function Get-CortexCode {
    param($Value)

    $failure = Get-CortexCause -Value $Value
    if ($failure -isnot [System.Exception]) { return }
    # an http client reports its own deadline as a canceled task carrying a TimeoutException
    if ($failure -is [System.OperationCanceledException]) {
        if ($failure.InnerException -is [System.TimeoutException]) { return 'timeout' }
        return
    }
    if ($failure -is [System.Management.Automation.PipelineStoppedException]) { return }
    if ($failure -is [DivergentCortex.Errors.CortexError]) {
        if ([DivergentCortex.Errors.Registry]::Contains($failure.ErrorCode)) { return $failure.ErrorCode }
        return 'internal_error'
    }
    if ($failure -is [System.TimeoutException]) { return 'timeout' }
    if ($failure -is [System.UnauthorizedAccessException]) { return 'forbidden' }
    if ($failure -is [System.IO.FileNotFoundException] -or $failure -is [System.IO.DirectoryNotFoundException] -or
        $failure -is [System.Management.Automation.ItemNotFoundException]) { return 'not_found' }
    if ($failure -is [System.Net.Sockets.SocketException]) {
        switch ($failure.SocketErrorCode.ToString()) {
            'TimedOut' { return 'timeout' }
            { $_ -in 'ConnectionRefused', 'ConnectionReset', 'ConnectionAborted', 'Shutdown' } { return 'dependency_unavailable' }
        }
    }
    return 'internal_error'
}

function New-CortexDefinition {
    param([string]$Code)

    return [pscustomobject]@{
        code    = $Code
        message = [DivergentCortex.Errors.Registry]::Message($Code)
        status  = [DivergentCortex.Errors.Registry]::Status($Code)
    }
}

<#
.SYNOPSIS
Returns the fixed definition of a registry code, or of every code.
#>
function Get-CortexErrorDefinition {
    [CmdletBinding()]
    param([Parameter(Position = 0)][string]$Code)

    if (-not $PSBoundParameters.ContainsKey('Code')) {
        return [DivergentCortex.Errors.Registry]::Codes | ForEach-Object { New-CortexDefinition -Code $_ }
    }
    if (-not [DivergentCortex.Errors.Registry]::Contains($Code)) {
        Write-CortexRefusal -Caller $PSCmdlet -Message 'Unknown error code.'
        return
    }
    return New-CortexDefinition -Code $Code
}

<#
.SYNOPSIS
Classifies an exception or error record without formatting it. Matches pyerrors.classify_error.
#>
function Resolve-CortexError {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][object]$ErrorObject)

    $code = Get-CortexCode -Value $ErrorObject
    if ($null -eq $code) {
        Write-CortexRefusal -Caller $PSCmdlet -Message 'Classify an exception, not another value or a cancellation.'
        return
    }
    return New-CortexDefinition -Code $code
}

<#
.SYNOPSIS
Returns the client envelope: registry code and fixed message only.
#>
function ConvertTo-PublicError {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][object]$ErrorObject)

    $code = Get-CortexCode -Value $ErrorObject
    if ($null -eq $code) {
        Write-CortexRefusal -Caller $PSCmdlet -Message 'Classify an exception, not another value or a cancellation.'
        return
    }
    return [ordered]@{ error = [ordered]@{ code = $code; message = [DivergentCortex.Errors.Registry]::Message($code) } }
}

# script frames of an error record, outermost first
function Get-CortexFrame {
    param($Value)

    if ($Value -isnot [System.Management.Automation.ErrorRecord] -or -not $Value.ScriptStackTrace) { return }
    $lines = @($Value.ScriptStackTrace -split "`r?`n")
    [array]::Reverse($lines)
    foreach ($line in $lines) {
        if ($line -match '^at (.+?), (.+): [^:]+ (\d+)$') {
            $name = if ($Matches[1] -eq '<ScriptBlock>') { '<module>' } else { $Matches[1] }
            [pscustomobject]@{ filename = $Matches[2]; function = $name; line = [int]$Matches[3] }
        }
    }
}

<#
.SYNOPSIS
Returns the definition, exception type and script frames of a failure. Pass the error record to keep its frames.
#>
function Get-CortexErrorReport {
    [CmdletBinding()]
    param([Parameter(Position = 0)][AllowNull()][object]$ErrorObject)

    $code = Get-CortexCode -Value $ErrorObject
    if ($null -eq $code) {
        Write-CortexRefusal -Caller $PSCmdlet -Message 'Classify an exception, not another value or a cancellation.'
        return
    }
    return [pscustomobject]@{
        definition     = New-CortexDefinition -Code $code
        exception_type = (Get-CortexCause -Value $ErrorObject).GetType().Name
        frames         = @(Get-CortexFrame -Value $ErrorObject)
    }
}

# the JSON string pylogger's json.dumps writes, ascii only, with angle brackets escaped
function ConvertTo-CortexJsonString {
    param([string]$Text)

    $builder = [System.Text.StringBuilder]::new('"')
    foreach ($unit in $Text.ToCharArray()) {
        $point = [int]$unit
        switch ($point) {
            34 { [void]$builder.Append('\"') }
            92 { [void]$builder.Append('\\') }
            8 { [void]$builder.Append('\b') }
            9 { [void]$builder.Append('\t') }
            10 { [void]$builder.Append('\n') }
            12 { [void]$builder.Append('\f') }
            13 { [void]$builder.Append('\r') }
            default {
                if ($point -ge 32 -and $point -lt 127 -and $point -ne 60 -and $point -ne 62) { [void]$builder.Append($unit) }
                else { [void]$builder.AppendFormat('\u{0:x4}', $point) }
            }
        }
    }
    return $builder.Append('"').ToString()
}

<#
.SYNOPSIS
Returns the record text pylogger.log_error writes, with context values omitted.
.DESCRIPTION
The caller writes it, so the record carries the caller's own name and line:
Write-Log -Message (Get-CortexErrorLogMessage $_) -Severity Error
.PARAMETER Context
A dictionary or a list of field names. Only the names are kept.
#>
function Get-CortexErrorLogMessage {
    [CmdletBinding()]
    param(
        [Parameter(Position = 0)][AllowNull()][object]$ErrorObject,
        [Parameter(Position = 1)][AllowNull()][object]$Context
    )

    $report = Get-CortexErrorReport -ErrorObject $ErrorObject
    if ($null -eq $report) { return }
    $frames = @(foreach ($frame in $report.frames) {
            '{{"filename": {0}, "function": {1}, "line": {2}}}' -f (ConvertTo-CortexJsonString $frame.filename),
            (ConvertTo-CortexJsonString $frame.function), $frame.line
        })
    $keys = if ($Context -is [System.Collections.IDictionary]) { @($Context.Keys) } else { @($Context) }
    $names = [System.Collections.Generic.List[string]]::new()
    foreach ($key in $keys) {
        if ($key -is [string] -and -not $names.Contains($key)) { $names.Add($key) }
    }
    $fields = @(foreach ($name in $names) { (ConvertTo-CortexJsonString $name) + ': "[omitted]"' })
    return 'Operation failed; report={{"code": "{0}", "exception_type": {1}, "frames": [{2}], "context": {{{3}}}}}' -f
    $report.definition.code, (ConvertTo-CortexJsonString $report.exception_type), ($frames -join ', '), ($fields -join ', ')
}
