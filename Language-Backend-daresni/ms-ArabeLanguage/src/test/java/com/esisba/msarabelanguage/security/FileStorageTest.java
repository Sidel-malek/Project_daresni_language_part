package com.esisba.msarabelanguage.security;

import com.esisba.msarabelanguage.fileManagement.FileUploadProperties;
import com.esisba.msarabelanguage.fileManagement.service.FileSystemStorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileStorageTest {

    @TempDir Path tmp;

    @Test
    void neverLeavesTheUploadDirectory() throws Exception {
        Path uploads = Files.createDirectory(tmp.resolve("uploads"));
        Files.writeString(tmp.resolve("secret.txt"), "secret");
        FileUploadProperties properties = new FileUploadProperties();
        properties.setLocation(uploads.toString());
        FileSystemStorageService storage = new FileSystemStorageService(properties);

        for (String name : new String[]{"../../x.txt", "..\\..\\x.txt", "examen été.pdf"}) {
            String saved = storage.saveFile(new MockMultipartFile("f", name, null, new byte[]{1}));
            assertTrue(Files.exists(uploads.resolve(saved)), saved);
            assertTrue(storage.loadFile(saved).exists());
        }
        assertThrows(RuntimeException.class, () -> storage.loadFile("../secret.txt"));
    }
}
