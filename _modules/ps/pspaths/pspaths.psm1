# PowerShell paths family, the same behavior as py/pypaths. it writes no log records: the logger sits above paths

. (Join-Path $PSScriptRoot 'text.ps1')
. (Join-Path $PSScriptRoot 'filesystem.ps1')
. (Join-Path $PSScriptRoot 'project-root.ps1')

Export-ModuleMember -Function @(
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
