package com.esisba.msarabelanguage.fileManagement.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

public interface IFileSytemStorage {
    void init();
    String saveFile(MultipartFile file);
    String saveFile(InputStream content, String originalName);
    Resource loadFile(String fileName);
}
