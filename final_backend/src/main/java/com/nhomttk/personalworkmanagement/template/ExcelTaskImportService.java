package com.nhomttk.personalworkmanagement.template;

import java.io.InputStream;
import java.util.*;

import org.apache.poi.ss.usermodel.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.nhomttk.personalworkmanagement.adapter.SpreadsheetTaskAdapter;
import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class ExcelTaskImportService extends TaskImportTemplate {

    @Autowired private SpreadsheetTaskAdapter adapter;

    @Override
    protected List<Map<String, String>> parseFile(MultipartFile file) {
        try {
            List<Map<String, String>> result = new ArrayList<>();

            InputStream is = file.getInputStream();
            Workbook workbook = WorkbookFactory.create(is);
            Sheet sheet = workbook.getSheetAt(0);

            Row header = sheet.getRow(0);
            List<String> headers = new ArrayList<>();

            for (Cell c : header) {
                headers.add(c.getStringCellValue());
            }

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                Map<String, String> map = new HashMap<>();

                for (int j = 0; j < headers.size(); j++) {
                    Cell cell = row.getCell(j);
                    map.put(headers.get(j), getCellValue(cell));
                }

                result.add(map);
            }

            workbook.close();
            return result;

        } catch (Exception e) {
            throw new RuntimeException("Excel parse error");
        }
    }

    @Override
    protected List<Task> convertData(List<Map<String, String>> rawData) {
        return adapter.convert(rawData);
    }

    private String getCellValue(Cell cell) {
        if (cell == null) return "";

        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue();
            case NUMERIC -> String.valueOf(cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> "";
        };
    }
}