<?php
declare(strict_types=1);

function xmlEsc(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_XML1, 'UTF-8');
}

function buildContactMessagesXlsx(array $rows): array
{
    $headers = [
        'ID',
        'Full Name',
        'Email',
        'Phone',
        'Subject',
        'Message',
        'Google Sheet Synced',
        'Submitted At',
    ];

    $allRows = [$headers];
    foreach ($rows as $r) {
        $allRows[] = [
            (string) ($r['id'] ?? ''),
            (string) ($r['fullName'] ?? ''),
            (string) ($r['email'] ?? ''),
            (string) ($r['phone'] ?? ''),
            (string) ($r['subject'] ?? ''),
            (string) ($r['message'] ?? ''),
            !empty($r['syncedToSheet']) ? 'Yes' : 'No',
            (string) ($r['createdAt'] ?? ''),
        ];
    }

    if (class_exists('ZipArchive')) {
        $tmpFile = tempnam(sys_get_temp_dir(), 'intrax_xlsx_');
        if ($tmpFile !== false) {
            $zip = new ZipArchive();
            if ($zip->open($tmpFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true) {
                $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>');

                $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>');

                $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>');

                $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Contact Messages" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>');

                $zip->addFromString('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF102B58"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>');

                $cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
                $sheetRowsXml = '';
                foreach ($allRows as $rIdx => $rowValues) {
                    $rowNum = $rIdx + 1;
                    $styleAttr = $rIdx === 0 ? ' s="1"' : '';
                    $sheetRowsXml .= '<row r="' . $rowNum . '">';
                    foreach ($rowValues as $cIdx => $val) {
                        $cellRef = $cols[$cIdx] . $rowNum;
                        $sheetRowsXml .= '<c r="' . $cellRef . '" t="inlineStr"' . $styleAttr . '><is><t xml:space="preserve">' . xmlEsc($val) . '</t></is></c>';
                    }
                    $sheetRowsXml .= '</row>';
                }

                $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>
    <col min="1" max="1" width="10" customWidth="1"/>
    <col min="2" max="2" width="25" customWidth="1"/>
    <col min="3" max="3" width="32" customWidth="1"/>
    <col min="4" max="4" width="22" customWidth="1"/>
    <col min="5" max="5" width="30" customWidth="1"/>
    <col min="6" max="6" width="55" customWidth="1"/>
    <col min="7" max="7" width="20" customWidth="1"/>
    <col min="8" max="8" width="26" customWidth="1"/>
  </cols>
  <sheetData>' . $sheetRowsXml . '</sheetData>
</worksheet>';

                $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);
                $zip->close();

                $binary = file_get_contents($tmpFile);
                @unlink($tmpFile);
                if ($binary !== false) {
                    return [
                        'contentType' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                        'filename' => 'intrax-solutions-messages.xlsx',
                        'body' => $binary,
                    ];
                }
            }
            @unlink($tmpFile);
        }
    }

    // Fallback CSV if ZipArchive is unavailable
    $fh = fopen('php://temp', 'r+');
    if ($fh !== false) {
        fwrite($fh, "\xEF\xBB\xBF");
        foreach ($allRows as $rowValues) {
            fputcsv($fh, $rowValues);
        }
        rewind($fh);
        $csv = stream_get_contents($fh);
        fclose($fh);
        return [
            'contentType' => 'text/csv; charset=utf-8',
            'filename' => 'intrax-solutions-messages.csv',
            'body' => $csv !== false ? $csv : '',
        ];
    }

    return [
        'contentType' => 'text/plain; charset=utf-8',
        'filename' => 'intrax-solutions-messages.txt',
        'body' => '',
    ];
}
