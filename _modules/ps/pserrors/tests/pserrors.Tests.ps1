# public taxonomy and non-disclosure cases, the same as py/pyerrors/tests

BeforeAll {
    Import-Module (Join-Path (Split-Path -Parent $PSScriptRoot) 'pserrors.psd1') -Force
    $script:secret = 'private-canary-value'
}

Describe 'taxonomy' {
    It 'classifies <_>' -ForEach @(
        'CortexError:internal_error', 'InvalidParameterError:invalid_parameter', 'AuthenticationError:unauthenticated',
        'PermissionDeniedError:forbidden', 'NotFoundError:not_found', 'ConflictError:conflict',
        'DependencyUnavailableError:dependency_unavailable', 'OperationTimeoutError:timeout',
        'ResourceExhaustedError:resource_exhausted'
    ) {
        $name, $code = $_ -split ':'
        $failure = New-Object "DivergentCortex.Errors.$name"
        $definition = Resolve-CortexError $failure
        $definition.code | Should -BeExactly $code
        $failure.Message | Should -BeExactly $definition.message
        (ConvertTo-PublicError $failure | ConvertTo-Json -Compress) |
            Should -BeExactly ('{{"error":{{"code":"{0}","message":"{1}"}}}}' -f $code, $definition.message)
    }

    It 'holds every code with its status' {
        @(Get-CortexErrorDefinition).Count | Should -Be 10
        (Get-CortexErrorDefinition 'method_not_allowed').status | Should -Be 405
        { Get-CortexErrorDefinition 'nonsense' -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
    }

    It 'classifies <code> from the runtime' -ForEach @(
        @{ failure = [System.TimeoutException]::new(); code = 'timeout' }
        @{ failure = [System.UnauthorizedAccessException]::new(); code = 'forbidden' }
        @{ failure = [System.IO.FileNotFoundException]::new(); code = 'not_found' }
        @{ failure = [System.IO.DirectoryNotFoundException]::new(); code = 'not_found' }
        @{ failure = [System.Net.Sockets.SocketException]::new(10061); code = 'dependency_unavailable' }
        @{ failure = [System.InvalidOperationException]::new(); code = 'internal_error' }
        @{ failure = [System.ArgumentException]::new(); code = 'internal_error' }
    ) {
        (Resolve-CortexError $failure).code | Should -BeExactly $code
    }

    It 'refuses a value that is not an application error' {
        foreach ($value in @($null, $script:secret, [System.OperationCanceledException]::new(),
                [System.Management.Automation.PipelineStoppedException]::new())) {
            { Resolve-CortexError $value -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        }
    }

    It 'fails closed on a changed code' {
        $failure = [DivergentCortex.Errors.InvalidParameterError]::new()
        $failure.ErrorCode = $script:secret
        (Resolve-CortexError $failure).code | Should -BeExactly 'internal_error'
    }
}

Describe 'report' {
    BeforeAll {
        function Invoke-Failing { throw [System.InvalidOperationException]::new($script:secret) }
        try { Invoke-Failing } catch { $script:record = $_ }
    }

    It 'keeps frames and type but no values' {
        $report = Get-CortexErrorReport $script:record
        $report.exception_type | Should -BeExactly 'InvalidOperationException'
        $report.frames[-1].function | Should -BeExactly 'Invoke-Failing'
        ($report | ConvertTo-Json -Depth 4) | Should -Not -Match $script:secret
    }

    It 'writes the record text with names only' {
        $text = Get-CortexErrorLogMessage $script:record ([ordered]@{ password = $script:secret; "<k$([char]0xe9)>" = 1 })
        $text | Should -Not -Match $script:secret
        $text | Should -BeLike 'Operation failed; report={"code": "internal_error", "exception_type": "InvalidOperationException", "frames": `[{"filename": *'
        $bs = [char]92
        $text.Contains("`"context`": {`"password`": `"[omitted]`", `"${bs}u003ck${bs}u00e9${bs}u003e`": `"[omitted]`"}}") | Should -BeTrue
    }
}
