package com.nhomttk.personalworkmanagement.template;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

import org.apache.commons.csv.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.nhomttk.personalworkmanagement.adapter.SpreadsheetTaskAdapter;
import com.nhomttk.personalworkmanagement.model.Task;

@Component
public class CsvTaskImportService extends TaskImportTemplate {

    @Autowired private SpreadsheetTaskAdapter adapter;

    @Override
protected List<Map<String, String>> parseFile(MultipartFile file) {
    try {
        List<Map<String, String>> result = new ArrayList<>();

        // Skip BOM if present
        InputStream inputStream = file.getInputStream();
        PushbackInputStream pushbackStream = new PushbackInputStream(inputStream, 3);
        byte[] bom = new byte[3];
        int bytesRead = pushbackStream.read(bom);
        
        // Check for UTF-8 BOM (EF BB BF)
        if (bytesRead >= 3 && bom[0] == (byte) 0xEF && bom[1] == (byte) 0xBB && bom[2] == (byte) 0xBF) {
            // BOM detected, already skipped
        } else {
            // No BOM, push bytes back
            pushbackStream.unread(bom, 0, bytesRead);
        }

        BufferedReader br = new BufferedReader(
            new InputStreamReader(pushbackStream, StandardCharsets.UTF_8)
        );

        CSVParser parser = new CSVParser(br,
            CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .build()
        );

        for (CSVRecord r : parser) {
            Map<String, String> rowMap = r.toMap();
            
            // Clean up header names if they have BOM or special characters
            Map<String, String> cleanedMap = new LinkedHashMap<>();
            for (Map.Entry<String, String> entry : rowMap.entrySet()) {
                String key = entry.getKey();
                // Remove BOM and non-printable characters
                key = key.replaceAll("^[\\p{C}]+", ""); // Remove control characters
                key = key.trim();
                cleanedMap.put(key, entry.getValue());
            }
            
            result.add(cleanedMap);
        }

        parser.close();
        return result;

    } catch (Exception e) {
        e.printStackTrace(); // Log the actual error
        throw new RuntimeException("CSV parse error: " + e.getMessage());
    }
}

    @Override
    protected List<Task> convertData(List<Map<String, String>> rawData) {
        return adapter.convert(rawData);
    }
}