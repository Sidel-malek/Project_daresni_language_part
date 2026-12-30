package com.esisba.msarabelanguage.seed;

import com.esisba.msarabelanguage.entities.Class.Language;
import com.esisba.msarabelanguage.entities.Class.Level;
import com.esisba.msarabelanguage.entities.Class.Step;
import com.esisba.msarabelanguage.entities.Enum.LanguageEnum;
import com.esisba.msarabelanguage.entities.Enum.Linguistic;
import com.esisba.msarabelanguage.fileManagement.service.IFileSytemStorage;
import com.esisba.msarabelanguage.repositories.LanguageRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

/**
 * Ajoute au démarrage les cours de resources/seed, si APP_SEED=true.
 * Un fichier par niveau, langue-sujet-niveau.md (une étape par titre "# "), et son examen en .pdf.
 * Un niveau qui existe déjà n'est jamais modifié : relancer est sans effet.
 */
@Component
@ConditionalOnProperty(name = "app.seed", havingValue = "true")
@RequiredArgsConstructor
public class LanguageSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(LanguageSeeder.class);

    private final LanguageRepository languages;
    private final IFileSytemStorage storage;

    @Override
    public void run(String... args) throws IOException {
        Resource[] courses = new PathMatchingResourcePatternResolver().getResources("classpath:seed/*.md");
        // l'ordre des niveaux compte : A1 avant A2
        Arrays.sort(courses, Comparator.comparing(Resource::getFilename));

        int added = 0;
        for (Resource course : courses) {
            if (seed(course)) added++;
        }
        log.info("Seed terminé : {} niveaux ajoutés, {} déjà présents", added, courses.length - added);
    }

    private boolean seed(Resource course) throws IOException {
        String baseName = course.getFilename().replace(".md", "");
        String[] parts = baseName.split("-");
        LanguageEnum name = LanguageEnum.valueOf(parts[0]);
        Linguistic linguistic = Linguistic.valueOf(parts[1]);

        Language language = languages.findByLanguageAndLinguistic(name, linguistic);
        if (language == null) {
            language = new Language(null, linguistic, name, new ArrayList<>(), new ArrayList<>());
        }
        if (language.getLevels() == null) {
            language.setLevels(new ArrayList<>());
        }
        if (language.getLevels().stream().anyMatch(level -> parts[2].equalsIgnoreCase(level.getName()))) {
            return false;
        }

        List<Step> steps = steps(course.getContentAsString(StandardCharsets.UTF_8));
        String examFile;
        try (InputStream exam = course.createRelative(baseName + ".pdf").getInputStream()) {
            examFile = storage.saveFile(exam, baseName + ".pdf");
        }
        language.getLevels().add(new Level(parts[2], steps, examFile));
        languages.save(language);
        return true;
    }

    private static List<Step> steps(String markdown) {
        return Arrays.stream(markdown.replace("\r\n", "\n").split("(?m)^# "))
                .filter(section -> !section.isBlank())
                .map(section -> section.split("\n", 2))
                .map(section -> new Step(section[0].strip(), section[1].strip()))
                .toList();
    }
}
