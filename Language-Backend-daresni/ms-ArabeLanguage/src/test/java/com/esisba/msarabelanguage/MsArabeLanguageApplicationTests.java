package com.esisba.msarabelanguage;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "MONGODB_URI=mongodb://localhost:27017/test") // connexion paresseuse
class MsArabeLanguageApplicationTests {

    @Test
    void contextLoads() {
    }

}
