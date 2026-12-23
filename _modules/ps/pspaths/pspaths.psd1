@{
    RootModule        = 'pspaths.psm1'
    ModuleVersion     = '2026.12.13.2198'
    GUID              = 'b7c1f4a2-6d3e-4a8b-9f51-2c7e0d9a4b16'
    Author            = 'Divergent Cortex'
    Description       = 'Path operations and project root discovery, matching pypaths.'
    PowerShellVersion = '5.1'
    FunctionsToExport = @(
        'Add-ModulePath'
        'ConvertTo-NormalizedPath'
        'ConvertTo-RelativeName'
        'Get-ContainedRealPath'
        'Get-LeafName'
        'Get-ModuleRoot'
        'Get-ProjectRelativePath'
        'Get-ProjectRoot'
        'Get-RealPath'
        'Get-RealPathIfPresent'
        'Get-ScriptRoot'
        'Import-ProjectPaths'
        'Initialize-Directory'
        'Join-NormalizedPath'
        'Join-PathList'
        'Resolve-NormalizedPath'
        'Resolve-ProjectRoot'
        'Test-DirectoryExists'
        'Test-FileExists'
    )
    CmdletsToExport   = @()
    VariablesToExport = @()
    AliasesToExport   = @()
}
