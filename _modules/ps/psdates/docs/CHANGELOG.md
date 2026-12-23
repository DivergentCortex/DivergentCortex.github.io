# Psdates Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2207] - dates docs: the contract and family docs state the one behavior of every language
dates docs: the contract and family docs state the one behavior of every language

The dates contract lists the shared input grammar, the clock-change and range rules, the per-language names of every operation and how each language reports a refusal. shdates docs describe its current functions, psdates has its README, architecture, index, ownership and contract link, and the PowerShell index lists it.

## [2026.12.13.2206] - psdates: add the PowerShell dates family matching pydates
psdates: add the PowerShell dates family matching pydates

New ps/psdates with ConvertTo-LocalDateTime, Format-LocalDate, Format-LocalDateTime, ConvertTo-IngestionDate, Add-LocalDateDay, the UTC job and backup clocks and the reset clock, sharing the input grammar, numbers as epoch seconds, years 0002 to 9998, forward DST gap and earlier repeated time. Refused input is an ArgumentException and a result out of range an ArgumentOutOfRangeException, both non-terminating. Its Pester tests run the same fixtures as the other languages. shdates elapsed_ms drops fractions toward zero like the other languages.

