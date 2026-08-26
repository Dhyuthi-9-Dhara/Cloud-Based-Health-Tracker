package com.example.healthcloud.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class SupabaseStorageService {

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.service.key}")
    private String serviceKey;

    @Value("${supabase.storage.bucket}")
    private String bucket;

    private final RestTemplate restTemplate = new RestTemplate();

    // Upload file
    public String uploadFile(MultipartFile file) throws IOException {

        String fileName =
                System.currentTimeMillis() + "_"
                        + file.getOriginalFilename();

        String uploadUrl =
                supabaseUrl
                        + "/storage/v1/object/"
                        + bucket
                        + "/"
                        + fileName;

        HttpHeaders headers = new HttpHeaders();

        headers.setBearerAuth(serviceKey);
        headers.set("apikey", serviceKey);

        String contentType = file.getContentType();

        if (contentType != null) {
            headers.setContentType(
                    MediaType.parseMediaType(contentType)
            );
        } else {
            headers.setContentType(
                    MediaType.APPLICATION_OCTET_STREAM
            );
        }

        HttpEntity<byte[]> entity =
                new HttpEntity<>(file.getBytes(), headers);

        ResponseEntity<String> response =
                restTemplate.exchange(
                        uploadUrl,
                        HttpMethod.POST,
                        entity,
                        String.class
                );

        if (response.getStatusCode().is2xxSuccessful()) {

            return supabaseUrl
                    + "/storage/v1/object/public/"
                    + bucket
                    + "/"
                    + fileName;
        }

        throw new RuntimeException(
                "File upload failed: " + response.getBody()
        );
    }

    // Delete file from Supabase Storage
    public void deleteFile(String fileUrl) {

        if (fileUrl == null || fileUrl.isEmpty()) {
            return;
        }

        // Bucket name followed by "/"
        String bucketMarker = bucket + "/";

        // Find the bucket inside the URL
        int bucketIndex = fileUrl.indexOf(bucketMarker);

        // Check whether the URL contains the bucket
        if (bucketIndex == -1) {
            throw new RuntimeException(
                    "Invalid Supabase file URL: " + fileUrl
            );
        }

        // Extract only the file path after the bucket
        String filePath = fileUrl.substring(
                bucketIndex + bucketMarker.length()
        );

        String deleteUrl =
                supabaseUrl
                        + "/storage/v1/object/"
                        + bucket
                        + "/"
                        + filePath;

        HttpHeaders headers = new HttpHeaders();

        headers.setBearerAuth(serviceKey);
        headers.set("apikey", serviceKey);

        HttpEntity<Void> entity =
                new HttpEntity<>(headers);

        ResponseEntity<String> response =
                restTemplate.exchange(
                        deleteUrl,
                        HttpMethod.DELETE,
                        entity,
                        String.class
                );

        if (!response.getStatusCode().is2xxSuccessful()) {

            throw new RuntimeException(
                    "File deletion failed: "
                            + response.getBody()
            );
        }
    }
}
