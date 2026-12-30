package com.esisba.msarabelanguage.API;

import com.esisba.msarabelanguage.entities.Class.*;
import com.esisba.msarabelanguage.fileManagement.service.IFileSytemStorage;
import com.esisba.msarabelanguage.models.StudentAuth;
import com.esisba.msarabelanguage.proxies.StudentProxy;
import com.esisba.msarabelanguage.repositories.LanguageRepository;
import com.esisba.msarabelanguage.repositories.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({AdminController.class, StudentController.class})
class LanguageFlowTest {

    @Autowired MockMvc mvc;
    @MockBean StudentProxy proxy;
    @MockBean LanguageRepository languages;
    @MockBean StudentRepository students;
    @MockBean IFileSytemStorage storage;

    @BeforeEach
    void setUp() {
        StudentAuth auth = new StudentAuth();
        auth.setId("s1");
        when(proxy.getEtudiant("t")).thenReturn(auth);
        when(proxy.getRole("t")).thenReturn("admin");
    }

    private Language language(List<StudentInfo> infos) {
        return new Language("l1", null, null,
                List.of(new Level("A1", List.of(new Step("a", "a")), "exam.pdf")), infos);
    }

    @Test
    void languageListSurvivesMissingStudentsAndMovedLevels() throws Exception {
        when(languages.findAll()).thenReturn(List.of(
                language(null), language(List.of(new StudentInfo("s1", null, 0, 5)))));
        mvc.perform(get("/student/languages").header("Authorization", "t"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void rejectClearsTheSolutionAndKeepsTheLevel() throws Exception {
        StudentInfo info = new StudentInfo("s1", "solution.pdf", 0, 0);
        Language language = language(List.of(info));
        when(languages.findByIdLang("l1")).thenReturn(language);

        mvc.perform(post("/admin/l1/submissions/s1/reject").header("Authorization", "t"))
                .andExpect(status().isOk());
        assertNull(info.getSolutionFile());
        assertEquals(0, info.getCurrentLevel());
        verify(languages).save(language);

        mvc.perform(post("/admin/l1/submissions/s1/reject").header("Authorization", "t"))
                .andExpect(status().isNotFound());
    }
}
