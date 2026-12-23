# reads the shared fixtures with date text kept as text. ConvertFrom-Json turns ISO strings into DateTime

function ConvertFrom-JsonElement {
    param([System.Text.Json.JsonElement]$Element)

    switch ($Element.ValueKind) {
        'Object' {
            $table = [ordered]@{}
            foreach ($property in $Element.EnumerateObject()) { $table[$property.Name] = ConvertFrom-JsonElement $property.Value }
            return [pscustomobject]$table
        }
        'Array' {
            $items = @(foreach ($item in $Element.EnumerateArray()) { ConvertFrom-JsonElement $item })
            return , $items
        }
        'String' { return $Element.GetString() }
        'Number' {
            $whole = 0L
            if ($Element.TryGetInt64([ref]$whole)) { return $whole }
            return $Element.GetDouble()
        }
        'True' { return $true }
        'False' { return $false }
        default { return $null }
    }
}

function Read-DateFixture {
    param([string]$Name)

    $modulesRoot = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))
    $text = Get-Content -LiteralPath (Join-Path $modulesRoot "ts/tsdates/tests/$Name") -Raw -Encoding utf8
    return ConvertFrom-JsonElement ([System.Text.Json.JsonDocument]::Parse($text).RootElement)
}
