package com.esisba.msarabelanguage.seed;

import com.esisba.msarabelanguage.entities.Class.Language;
import com.esisba.msarabelanguage.entities.Class.Level;
import com.esisba.msarabelanguage.entities.Class.Step;
import com.esisba.msarabelanguage.fileManagement.service.IFileSytemStorage;
import com.esisba.msarabelanguage.repositories.LanguageRepository;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class LanguageSeederTest {

    @Test
    void addsMissingLevelsOnceAndKeepsExistingOnes() throws Exception {
        List<Language> saved = new ArrayList<>();
        LanguageRepository languages = mock(LanguageRepository.class);
        when(languages.findByLanguageAndLinguistic(any(), any())).thenAnswer(call -> saved.stream()
                .filter(l -> l.getLanguage() == call.getArgument(0) && l.getLinguistic() == call.getArgument(1))
                .findFirst().orElse(null));
        when(languages.save(any(Language.class))).thenAnswer(call -> {
            Language language = call.getArgument(0);
            if (!saved.contains(language)) saved.add(language);
            return language;
        });
        IFileSytemStorage storage = mock(IFileSytemStorage.class);
        when(storage.saveFile(any(), anyString())).thenAnswer(call -> call.getArgument(1));

        LanguageSeeder seeder = new LanguageSeeder(languages, storage);
        seeder.run();

        assertEquals(6, saved.size());
        for (Language language : saved) {
            assertEquals(List.of("A1", "A2", "B1", "B2"), language.getLevels().stream().map(Level::getName).toList());
            for (Level level : language.getLevels()) {
                assertEquals(3, level.getSteps().size());
                for (Step step : level.getSteps()) {
                    assertFalse(step.getTitle().isBlank() || step.getContent().isBlank());
                }
            }
        }

        Level edited = saved.get(0).getLevels().get(0);
        edited.setSteps(List.of(new Step("modifié", "par l'admin")));
        seeder.run();
        assertEquals(6, saved.size());
        assertEquals(4, saved.get(0).getLevels().size());
        assertEquals("modifié", edited.getSteps().get(0).getTitle());
    }
}
