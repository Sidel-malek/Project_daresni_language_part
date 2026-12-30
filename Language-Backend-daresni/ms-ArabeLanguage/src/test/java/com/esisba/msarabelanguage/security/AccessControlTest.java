package com.esisba.msarabelanguage.security;

import com.esisba.msarabelanguage.API.AdminController;
import com.esisba.msarabelanguage.API.FileController;
import com.esisba.msarabelanguage.entities.Class.*;
import com.esisba.msarabelanguage.fileManagement.service.IFileSytemStorage;
import com.esisba.msarabelanguage.models.StudentAuth;
import com.esisba.msarabelanguage.proxies.StudentProxy;
import com.esisba.msarabelanguage.repositories.LanguageRepository;
import com.esisba.msarabelanguage.repositories.StudentRepository;
import feign.FeignException;
import feign.Request;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({AdminController.class, FileController.class})
class AccessControlTest {

    @Autowired MockMvc mvc;
    @MockBean StudentProxy proxy;
    @MockBean LanguageRepository languages;
    @MockBean StudentRepository students;
    @MockBean IFileSytemStorage storage;

    StudentInfo info = new StudentInfo("s1", "solution.pdf", 0, 0);

    @BeforeEach
    void setUp() {
        StudentAuth auth = new StudentAuth();
        auth.setId("s1");
        when(proxy.getRole("admin")).thenReturn("admin");
        when(proxy.getRole("student")).thenReturn("student");
        when(proxy.getEtudiant("student")).thenReturn(auth);
        when(proxy.getRole("forged")).thenThrow(new FeignException.Unauthorized("401",
                Request.create(Request.HttpMethod.GET, "/", Map.of(), null, null, null), null, Map.of()));
        when(storage.loadFile(anyString())).thenReturn(new ByteArrayResource(new byte[]{1}));

        Level level = new Level("A1", List.of(new Step("a", "a"), new Step("b", "b")), "exam.pdf");
        Language language = new Language();
        language.setLevels(List.of(level));
        language.setStudentInfos(List.of(info));
        when(languages.findAll()).thenReturn(List.of(language));
    }

    private void expect(String url, String token, int code) throws Exception {
        var request = get(url);
        if (token != null) request.header("Authorization", token);
        mvc.perform(request).andExpect(status().is(code));
    }

    @Test
    void adminRoutesRequireAdmin() throws Exception {
        expect("/admin/levels/all", null, 401);
        expect("/admin/levels/all", "forged", 401);
        expect("/admin/levels/all", "student", 403);
        expect("/admin/levels/all", "admin", 200);
    }

    @Test
    void filesAreRestrictedToTheirOwner() throws Exception {
        expect("/file/display/solution.pdf", null, 400);
        expect("/file/display/solution.pdf", "forged", 401);
        expect("/file/display/solution.pdf", "student", 200);
        expect("/file/display/autre.pdf", "student", 403);
        expect("/file/download/autre.pdf", "admin", 200);
    }

    @Test
    void examOpensOnlyAtLastStep() throws Exception {
        expect("/file/display/exam.pdf", "student", 403);
        info.setCurrentStep(1);
        expect("/file/display/exam.pdf", "student", 200);
    }
}
