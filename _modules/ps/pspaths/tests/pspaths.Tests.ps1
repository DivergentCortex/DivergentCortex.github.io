# the path cases every language runs from one fixture, then the behavior pypaths tests

BeforeDiscovery {
    $familyRoot = Split-Path -Parent $PSScriptRoot
    $fixture = Join-Path (Split-Path -Parent (Split-Path -Parent $familyRoot)) 'ts/tspaths/tests/path_cases.json'
    $cases = Get-Content -LiteralPath $fixture -Raw | ConvertFrom-Json
    $toTable = { param($items) @($items | ForEach-Object { @{ Case = $_ } }) }
    $normalizeCases = & $toTable $cases.normalize
    $joinCases = & $toTable (@($cases.join) + @($cases.join_absolute))
    $resolveCases = & $toTable $cases.resolve
    $relativeCases = & $toTable $cases.relative_name
    $relativeTypeCases = & $toTable $cases.relative_name_type_invalid
    $relativeRangeCases = & $toTable $cases.relative_name_range_invalid
    $projectRelativeCases = & $toTable $cases.project_relative
    $blankCases = & $toTable $cases.blank_invalid
    $projectRootCases = & $toTable $cases.project_root
    $realCases = & $toTable $cases.real_path
    $containedCases = & $toTable $cases.contained_real_path
}

BeforeAll {
    $script:familyRoot = Split-Path -Parent $PSScriptRoot
    Import-Module (Join-Path $script:familyRoot 'pspaths.psd1') -Force
    $fixture = Join-Path (Split-Path -Parent (Split-Path -Parent $script:familyRoot)) 'ts/tspaths/tests/path_cases.json'
    $script:layout = (Get-Content -LiteralPath $fixture -Raw | ConvertFrom-Json).tree

    $script:tree = Get-RealPath (Join-Path ([System.IO.Path]::GetTempPath()) "pspaths-tree-$([guid]::NewGuid())")
    foreach ($name in $script:layout.dirs) { [void](New-Item -ItemType Directory -Force -Path (Join-Path $script:tree $name)) }
    foreach ($name in $script:layout.files) {
        $file = Join-Path $script:tree $name
        [void](New-Item -ItemType Directory -Force -Path (Split-Path -Parent $file))
        Set-Content -LiteralPath $file -Value 'x' -NoNewline
    }
    foreach ($link in $script:layout.links.PSObject.Properties) {
        [void](New-Item -ItemType SymbolicLink -Path (Join-Path $script:tree $link.Name) -Target $link.Value)
    }

    function New-StandardRoot {
        param([string]$Folder, [switch]$NoModules)
        $docs = Join-Path $Folder 'docs'
        [void](New-Item -ItemType Directory -Force -Path $docs)
        foreach ($name in 'README.md', 'CHANGELOG.md') {
            Set-Content -LiteralPath (Join-Path $docs $name) -Value 'x'
            [void](New-Item -ItemType SymbolicLink -Path (Join-Path $Folder $name) -Target "docs/$name")
        }
        if (-not $NoModules) {
            [void](New-Item -ItemType SymbolicLink -Path (Join-Path $Folder '_modules') -Target (Join-Path (Split-Path -Parent $Folder) 'absent-commons'))
        }
        return $Folder
    }
}

Describe 'shared path cases' {
    It 'normalizes <Case.value>' -ForEach $normalizeCases {
        ConvertTo-NormalizedPath $Case.value | Should -BeExactly $Case.expected
    }

    It 'refuses blank input <Case>' -ForEach $blankCases {
        { ConvertTo-NormalizedPath $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        { Join-NormalizedPath $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        { Resolve-NormalizedPath $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        if ($null -ne $Case) { { Get-ScriptRoot $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException]) }
    }

    It 'joins <Case.parts>' -ForEach $joinCases {
        $parts = @($Case.parts)
        Join-NormalizedPath @parts | Should -BeExactly $Case.expected
    }

    It 'resolves <Case.parts>' -ForEach $resolveCases {
        $parts = @($Case.parts)
        Resolve-NormalizedPath @parts | Should -BeExactly $Case.expected
    }

    It 'accepts the relative name <Case.value>' -ForEach $relativeCases {
        ConvertTo-RelativeName $Case.value | Should -BeExactly $Case.expected
    }

    It 'refuses the wrong type of relative name <Case>' -ForEach $relativeTypeCases {
        { ConvertTo-RelativeName $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
    }

    It 'refuses the escaping relative name <Case>' -ForEach $relativeRangeCases {
        { ConvertTo-RelativeName $Case -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentOutOfRangeException])
    }

    It 'maps <Case.target> under <Case.root>' -ForEach $projectRelativeCases {
        $found = Get-ProjectRelativePath $Case.target $Case.root
        if ($null -eq $Case.expected) { $found | Should -BeNullOrEmpty }
        else { $found | Should -BeExactly $Case.expected }
    }

    It 'finds the root from <Case.start>' -ForEach $projectRootCases {
        $resolved = Resolve-ProjectRoot (Join-Path $script:tree $Case.start) -Registry (Join-Path $script:tree 'no-registry.json')
        $resolved.Path | Should -BeExactly (Join-Path $script:tree $Case.expected)
        $resolved.Source | Should -BeExactly 'indicators'
        $resolved.Indicators | Should -Be @($Case.indicators)
    }

    It 'follows links in <Case.parts>' -ForEach $realCases {
        $parts = @($Case.parts)
        $parts[0] = "$($script:tree)/$($parts[0])"
        $expected = if ($Case.expected) { Join-Path $script:tree $Case.expected } else { $script:tree }
        Get-RealPath @parts | Should -BeExactly $expected
    }

    It 'contains <Case.relative> under <Case.root>' -ForEach $containedCases {
        $found = Get-ContainedRealPath (Join-Path $script:tree $Case.root) $Case.relative
        if ($null -eq $Case.expected) { $found | Should -BeNullOrEmpty }
        else { $found | Should -BeExactly (Join-Path $script:tree $Case.expected).TrimEnd('/') }
    }
}

Describe 'filesystem behavior' {
    It 'answers false for empty and non-path values' {
        foreach ($value in '', $null, 5) {
            Test-FileExists $value | Should -BeFalse
            Test-DirectoryExists $value | Should -BeFalse
        }
    }

    It 'creates a directory and tells a file from a directory' {
        $made = Initialize-Directory (Join-Path $TestDrive 'nested/leaf')
        Test-DirectoryExists $made | Should -BeTrue
        Test-FileExists $made | Should -BeFalse
        Set-Content -LiteralPath (Join-Path $made 'sample.txt') -Value 'x'
        Test-FileExists (Join-Path $made 'sample.txt') | Should -BeTrue
        { Initialize-Directory (Join-Path $made 'sample.txt') -ErrorAction Stop } | Should -Throw
    }

    It 'keeps the lexical path of an absent target and refuses a loop' {
        $base = Get-RealPath $TestDrive
        [void](New-Item -ItemType Directory -Path (Join-Path $base 'target'))
        [void](New-Item -ItemType SymbolicLink -Path (Join-Path $base 'link') -Target (Join-Path $base 'target'))
        Set-Content -LiteralPath (Join-Path $base 'plain') -Value 'x'
        Get-RealPathIfPresent (Join-Path $base 'link') | Should -BeExactly (Join-Path $base 'target')
        Get-RealPathIfPresent (Join-Path $base 'link/absent') | Should -BeExactly (Join-Path $base 'link/absent')
        Get-RealPathIfPresent (Join-Path $base 'plain/below') | Should -BeExactly (Join-Path $base 'plain/below')
        { Get-RealPathIfPresent '' -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        { Get-RealPathIfPresent (Join-Path $script:tree 'loop') -ErrorAction Stop } | Should -Throw -ExceptionType ([System.IO.IOException])
    }

    It 'names the module root and puts its parent on the module path once' {
        $saved = $env:PSModulePath
        try {
            $added = Add-ModulePath 'pspaths'
            Add-ModulePath | Should -BeExactly $added
            (Get-ModuleRoot) | Should -BeExactly (Join-Path $added 'pspaths')
            $env:PSModulePath.Split(':')[0] | Should -BeExactly $added
            @($env:PSModulePath.Split(':') | Where-Object { $_ -ceq $added }).Count | Should -Be 1
            { Add-ModulePath 'nothing-here' -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentOutOfRangeException])
        }
        finally {
            $env:PSModulePath = $saved
        }
        Get-ScriptRoot $PSCommandPath | Should -BeExactly (Get-RealPath $PSScriptRoot)
    }

    It 'names leaves and joins path lists' {
        Get-LeafName '/repo/app/' | Should -BeExactly 'app'
        Get-LeafName 'a/..' | Should -BeExactly '..'
        foreach ($value in '', '.', '/') { Get-LeafName $value | Should -BeExactly '' }
        { Get-LeafName 5 -ErrorAction Stop } | Should -Throw
        Join-PathList @('a', ' b ', 'a') | Should -BeExactly 'a: b :a'
        Join-PathList @() | Should -BeExactly ''
        { Join-PathList 'a' -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        { Join-PathList @('a', ' ') -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
        { Join-PathList @('a:b') -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentOutOfRangeException])
    }
}

Describe 'project roots and path scripts' {
    BeforeEach {
        $script:base = Get-RealPath (Join-Path $TestDrive ([guid]::NewGuid()))
        [void](New-Item -ItemType Directory -Force -Path $script:base)
    }

    It 'takes the deepest registered project, through a link too' {
        $parent = Join-Path $script:base 'plugins'
        $child = Join-Path $parent 'career/dossier'
        [void](New-Item -ItemType Directory -Force -Path (Join-Path $child 'pkg'))
        [void](New-Item -ItemType SymbolicLink -Path (Join-Path $script:base 'linked') -Target $child)
        $registry = Join-Path $script:base 'projects.json'
        @{ plugins = @{ path = $parent }; dossier = @{ path = $child } } | ConvertTo-Json | Set-Content -LiteralPath $registry
        (Resolve-ProjectRoot (Join-Path $script:base 'linked/pkg') -Registry $registry).Slug | Should -BeExactly 'dossier'
        (Resolve-ProjectRoot (Join-Path $parent 'career') -Registry $registry).Slug | Should -BeExactly 'plugins'
        { Get-ProjectRoot (Join-Path $child 'pkg') -ErrorAction Stop } | Should -Throw -ExceptionType ([System.Collections.Generic.KeyNotFoundException])
    }

    It 'falls back to the indicators for an unusable registry <_>' -ForEach '{not json', '[]', '{"a":"text","b":{"path":3}}' {
        $project = New-StandardRoot (Join-Path $script:base 'project')
        $registry = Join-Path $script:base 'projects.json'
        Set-Content -LiteralPath $registry -Value $_
        $resolved = Resolve-ProjectRoot $project -Registry $registry
        $resolved.Path | Should -BeExactly $project
        $resolved.Source | Should -BeExactly 'indicators'
    }

    It 'resolves a nested project to itself and passes over a component with its own documents' {
        $parent = New-StandardRoot (Join-Path $script:base 'parent')
        $inner = New-StandardRoot (Join-Path $parent 'inner')
        $component = New-StandardRoot (Join-Path $parent 'mcp/server') -NoModules
        Get-ProjectRoot $inner | Should -BeExactly $inner
        Get-ProjectRoot $component | Should -BeExactly $parent
        Get-ProjectRoot (Join-Path $parent 'not-written-yet.log') | Should -BeExactly $parent
        { Get-ProjectRoot '   ' -ErrorAction Stop } | Should -Throw -ExceptionType ([System.ArgumentException])
    }

    It 'loads each project path script once and keeps projects apart' {
        $first = New-StandardRoot (Join-Path $script:base 'first')
        $second = New-StandardRoot (Join-Path $script:base 'second')
        $counter = Join-Path $script:base 'runs.txt'
        Set-Content -LiteralPath (Join-Path $first 'project_paths.ps1') -Value "Add-Content -LiteralPath '$counter' -Value x`n`$PROJECT_LABEL = 'first'`n`$LOGS = Join-Path `$PSScriptRoot 'logs'"
        Set-Content -LiteralPath (Join-Path $second 'project_paths.ps1') -Value "`$script:PROJECT_LABEL = 'second'"
        $loaded = Import-ProjectPaths $first
        $loaded.PROJECT_LABEL | Should -BeExactly 'first'
        $loaded.LOGS | Should -BeExactly (Join-Path $first 'logs')
        [void](Import-ProjectPaths (Join-Path $first 'docs'))
        @(Get-Content -LiteralPath $counter).Count | Should -Be 1
        (Import-ProjectPaths $second).PROJECT_LABEL | Should -BeExactly 'second'
        Get-Variable -Name PROJECT_LABEL -ErrorAction Ignore | Should -BeNullOrEmpty
    }

    It 'reports a missing or failing path script and caches neither' {
        $project = New-StandardRoot (Join-Path $script:base 'project')
        { Import-ProjectPaths $project -ErrorAction Stop } | Should -Throw -ExceptionType ([System.Collections.Generic.KeyNotFoundException])
        Set-Content -LiteralPath (Join-Path $project 'project_paths.ps1') -Value "throw 'broken'"
        { Import-ProjectPaths $project -ErrorAction Stop } | Should -Throw '*broken*'
        Set-Content -LiteralPath (Join-Path $project 'project_paths.ps1') -Value "`$PROJECT_LABEL = 'repaired'"
        (Import-ProjectPaths $project).PROJECT_LABEL | Should -BeExactly 'repaired'
    }
}

AfterAll {
    if ($script:tree -and (Test-Path -LiteralPath $script:tree)) { Remove-Item -LiteralPath $script:tree -Recurse -Force }
}
