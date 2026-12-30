package com.esisba.msarabelanguage.fileManagement.service;

import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
//import com.esisba.msarabelanguage.fileManagement.exception.FileNotFoundException;
//import com.esisba.msarabelanguage.fileManagement.exception.FileStorageException;

import com.esisba.msarabelanguage.fileManagement.FileUploadProperties;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;


@Service
public class FileSystemStorageService implements IFileSytemStorage {

    private final Path dirLocation;

    @Autowired
    public FileSystemStorageService(FileUploadProperties fileUploadProperties) {
        this.dirLocation = Paths.get(fileUploadProperties.getLocation())
                .toAbsolutePath()
                .normalize();
    }

    @Override
    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(this.dirLocation);
        }
        catch (Exception ex) {
            throw new RuntimeException("Could not create upload directory!", ex);
        }
    }

    @Override
    public String saveFile(MultipartFile file) {
        try (InputStream content = file.getInputStream()) {
            return saveFile(content, file.getOriginalFilename());
        } catch (IOException e) {
            throw new RuntimeException("Could not upload file", e);
        }
    }

    @Override
    public String saveFile(InputStream content, String originalName) {
        try {
            // ne garder que le nom, sans chemin ni caractère spécial
            String fileName = String.valueOf(originalName)
                    .replaceAll("^.*[/\\\\]", "")
                    .replaceAll("[^\\p{L}\\p{M}\\p{N}._ -]", "_");
            String uniqueFilename = System.currentTimeMillis() + "_" + fileName;
            Path dfile = this.dirLocation.resolve(uniqueFilename);

            Files.copy(content, dfile, StandardCopyOption.REPLACE_EXISTING);
            return uniqueFilename ;

        } catch (Exception e) {
            throw new RuntimeException("Could not upload file", e);
        }
    }

    @Override
    public Resource loadFile(String fileName) {
        try {
            Path file = this.dirLocation.resolve(fileName).normalize();
            if (!file.startsWith(this.dirLocation)) {
                throw new RuntimeException("Invalid file name");
            }
            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() || resource.isReadable()) {
                return resource;
            }
            else {
                throw new RuntimeException("Could not find file");
            }
        }
        catch (MalformedURLException e) {
            throw new RuntimeException("Could not download file", e);
        }
    }
}