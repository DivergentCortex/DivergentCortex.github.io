@{
    RootModule        = 'psdates.psm1'
    ModuleVersion     = '2026.12.13.2206'
    GUID              = '4e9a1c6b-2f73-4d58-9a0e-8b51d3c7e624'
    Author            = 'Divergent Cortex'
    Description       = 'Ingestion date helpers, job clock and reset clock, matching pydates.'
    PowerShellVersion = '5.1'
    FunctionsToExport = @(
        'Add-LocalDateDay'
        'ConvertTo-IngestionDate'
        'ConvertTo-LocalDateTime'
        'Format-LocalDate'
        'Format-LocalDateTime'
        'Get-ElapsedMillisecond'
        'Get-EpochMillisecond'
        'Get-NextLocalClockEpochMillisecond'
        'Get-UtcBackupTimestamp'
        'Get-UtcJobTimestamp'
    )
    CmdletsToExport   = @()
    VariablesToExport = @()
    AliasesToExport   = @()
}
