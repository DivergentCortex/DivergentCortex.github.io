@{
    RootModule        = 'pserrors.psm1'
    ModuleVersion     = '2026.12.13.2226'
    GUID              = 'b7c2f0d4-5a1e-4c37-9f68-2d94e1a0c6b3'
    Author            = 'Divergent Cortex'
    Description       = 'Public error codes, classification and safe reports, matching pyerrors.'
    PowerShellVersion = '5.1'
    FunctionsToExport = @(
        'ConvertTo-PublicError'
        'Get-CortexErrorDefinition'
        'Get-CortexErrorLogMessage'
        'Get-CortexErrorReport'
        'Resolve-CortexError'
    )
    CmdletsToExport   = @()
    VariablesToExport = @()
    AliasesToExport   = @()
}
