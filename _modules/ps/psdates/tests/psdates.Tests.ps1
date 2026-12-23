# the date, job clock and reset clock cases every language runs from one fixture

BeforeDiscovery {
    . (Join-Path $PSScriptRoot 'fixtures.ps1')
    $dates = Read-DateFixture 'date_cases.json'
    $reset = Read-DateFixture 'reset_clock_cases.json'
    $toTable = { param($items) @($items | ForEach-Object { @{ Case = $_ } }) }
    $stringCases = & $toTable $dates.strings
    $numberCases = & $toTable $dates.numbers
    $refusedCases = & $toTable $dates.refused
    $refusedNumberCases = & $toTable $dates.numbers_refused
    $shiftCases = & $toTable $dates.shift
    $shiftRefusedCases = & $toTable $dates.shift_refused
    $jobCases = & $toTable (Read-DateFixture 'job_clock_cases.json')
    $nextCases = & $toTable $reset.next_local
    $elapsedCases = & $toTable $reset.elapsed
    $invalidCases = & $toTable $reset.invalid
}

BeforeAll {
    . (Join-Path $PSScriptRoot 'fixtures.ps1')
    Import-Module (Join-Path (Split-Path -Parent $PSScriptRoot) 'psdates.psd1') -Force
    $script:previousZone = $env:TZ
    function Set-Zone {
        param([string]$Name)
        $env:TZ = $Name
        [System.TimeZoneInfo]::ClearCachedData()
    }
}

AfterAll {
    $env:TZ = $script:previousZone
    [System.TimeZoneInfo]::ClearCachedData()
}

Describe 'shared date cases' {
    BeforeEach {
        Set-Zone 'America/Los_Angeles'
    }

    It 'accepts <Case.value>' -ForEach $stringCases {
        Format-LocalDateTime $Case.value | Should -BeExactly $Case.expected
    }

    It 'accepts the number <Case.value>' -ForEach $numberCases {
        Format-LocalDateTime $Case.value | Should -BeExactly $Case.expected
    }

    It 'refuses text <Case>' -ForEach $refusedCases {
        { ConvertTo-LocalDateTime $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
    }

    It 'refuses the number <Case>' -ForEach $refusedNumberCases {
        { ConvertTo-LocalDateTime $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
    }

    It 'refuses a value of another type' {
        foreach ($value in @($null, $true, [double]::NaN, [double]::PositiveInfinity, @{}, @())) {
            { ConvertTo-LocalDateTime $value -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        }
    }

    It 'shifts <Case.value> by <Case.days>' -ForEach $shiftCases {
        Add-LocalDateDay $Case.value $Case.days | Should -BeExactly $Case.expected
    }

    It 'refuses to shift <Case.value>' -ForEach $shiftRefusedCases {
        { Add-LocalDateDay $Case.value $Case.days -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
    }

    It 'refuses fractional days and an out of range result' {
        { Add-LocalDateDay '2026-01-01' 1.5 -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        { Add-LocalDateDay '9999-12-31' 1 -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentOutOfRangeException])
    }

    It 'reports the source type and local text at ingestion' {
        $text = ConvertTo-IngestionDate '2026-06-08 10:15'
        $text.source_type | Should -BeExactly 'string'
        $text.local_date | Should -BeExactly '2026-06-08'
        $text.local_datetime | Should -BeExactly '2026-06-08 10:15:00'
        (ConvertTo-IngestionDate 1767268800).source_type | Should -BeExactly 'epoch-seconds'
        (ConvertTo-IngestionDate (Get-Date)).source_type | Should -BeExactly 'datetime'
    }

    It 'reads a DateTime without a kind as local wall clock' {
        $gap = [datetime]::new(2026, 3, 8, 2, 30, 0, [System.DateTimeKind]::Unspecified)
        Format-LocalDateTime $gap | Should -BeExactly '2026-03-08 03:30:00'
        (ConvertTo-LocalDateTime '2026-11-01 01:30:00').Offset.TotalHours | Should -Be -7
    }
}

Describe 'shared job clock cases' {
    It 'formats <Case.instant>' -ForEach $jobCases {
        $script:instant = [System.DateTimeOffset]::Parse($Case.instant, [System.Globalization.CultureInfo]::InvariantCulture).UtcDateTime
        Mock -ModuleName psdates Get-UtcNow { return $script:instant }
        Get-UtcJobTimestamp | Should -BeExactly $Case.expected
        Get-UtcBackupTimestamp | Should -BeExactly $Case.backup
    }
}

Describe 'shared reset clock cases' {
    It '<Case.name>' -ForEach $nextCases {
        Set-Zone $Case.tz
        $now = [System.DateTimeOffset]::Parse($Case.now, [System.Globalization.CultureInfo]::InvariantCulture).ToUnixTimeMilliseconds()
        $expected = [System.DateTimeOffset]::Parse($Case.expected, [System.Globalization.CultureInfo]::InvariantCulture).ToUnixTimeMilliseconds()
        Get-NextLocalClockEpochMillisecond $Case.hour $Case.minute $Case.meridiem $now | Should -Be $expected
    }

    It 'measures from <Case.start> to <Case.now>' -ForEach $elapsedCases {
        Get-ElapsedMillisecond $Case.start $Case.now | Should -Be $Case.expected
    }

    It 'refuses hour <Case.hour> minute <Case.minute> meridiem <Case.meridiem>' -ForEach $invalidCases {
        $type = if ($Case.error -eq 'range') { [System.ArgumentOutOfRangeException] } else { [System.ArgumentException] }
        { Get-NextLocalClockEpochMillisecond $Case.hour $Case.minute $Case.meridiem -ErrorAction Stop } | Should -Throw -ExceptionType $type
    }

    It 'reads the clock when no instant is given' {
        $before = Get-EpochMillisecond
        $before | Should -BeGreaterThan 1700000000000
        Get-ElapsedMillisecond $before | Should -BeGreaterOrEqual 0
        Get-NextLocalClockEpochMillisecond 0 0 $null | Should -BeGreaterThan $before
    }
}
