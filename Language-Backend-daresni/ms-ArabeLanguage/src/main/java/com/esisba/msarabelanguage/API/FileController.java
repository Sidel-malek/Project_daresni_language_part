package com.esisba.msarabelanguage.API;

import com.esisba.msarabelanguage.entities.Class.Language;
import com.esisba.msarabelanguage.entities.Class.Level;
import com.esisba.msarabelanguage.entities.Class.StudentInfo;
import com.esisba.msarabelanguage.fileManagement.service.IFileSytemStorage;
import com.esisba.msarabelanguage.proxies.StudentProxy;
import com.esisba.msarabelanguage.repositories.LanguageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("file")
public class FileController {

    @Autowired
    LanguageRepository languageRepository;

    @Autowired
    IFileSytemStorage fileSytemStorage;

    @Autowired
    StudentProxy studentProxy;

    // display file
    @GetMapping("/display/{filename:.+}")
    public ResponseEntity<Resource> displayFile(@PathVariable("filename") String filename,
                                                @RequestHeader("Authorization") String token) {
        return serve(filename, token, ContentDisposition.inline());
    }

    //download  file solution exam
    @GetMapping("/download/{filename:.+}")
    public ResponseEntity<Resource> downloadFile(@PathVariable("filename") String filename,
                                                 @RequestHeader("Authorization") String token) {
        return serve(filename, token, ContentDisposition.attachment());
    }

    private ResponseEntity<Resource> serve(String filename, String token, ContentDisposition.Builder disposition) {
        if (!canRead(filename, token)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Forbidden");
        }

        Resource resource;
        try {
            resource = fileSytemStorage.loadFile(filename);
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found", e);
        }

        return ResponseEntity.ok()
                .contentType(MediaTypeFactory.getMediaType(resource).orElse(MediaType.APPLICATION_OCTET_STREAM))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        disposition.filename(filename, StandardCharsets.UTF_8).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(resource);
    }

    /** Admin : tout. Etudiant : sa propre solution, et l'examen de son niveau une fois à la dernière étape. */
    private boolean canRead(String filename, String token) {
        if ("admin".equals(studentProxy.getRole(token))) {
            return true;
        }
        String userId = studentProxy.getEtudiant(token).getId();

        for (Language language : languageRepository.findAll()) {
            if (language.getStudentInfos() == null) {
                continue;
            }
            for (StudentInfo info : language.getStudentInfos()) {
                if (!info.getIdStudent().equals(userId)) {
                    continue;
                }
                if (filename.equals(info.getSolutionFile())) {
                    return true;
                }
                if (language.getLevels() == null || info.getCurrentLevel() >= language.getLevels().size()) {
                    continue;
                }
                Level level = language.getLevels().get(info.getCurrentLevel());
                if (filename.equals(level.getExamFile()) && level.getSteps() != null
                        && info.getCurrentStep() + 1 == level.getSteps().size()) {
                    return true;
                }
            }
        }
        return false;
    }
}
