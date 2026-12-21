package com.example;

import io.quarkus.test.junit.QuarkusTest;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.CoreMatchers.containsString;

@QuarkusTest
class ExampleResourceTest {

    @Test
    void testLoginPageStatic() {
        given()
                .when().get("/login.html")
                .then()
                .statusCode(200)
                .body(containsString("Connexion"));
    }

    @Test
    void testAuthSuccess() {
        given()
                .formParam("login", "admin")
                .formParam("pass", "1234")
                .when().post("/annuaire")
                .then()
                .statusCode(200)
                .body(containsString("Annuaire"))
                .body(containsString("admin"));
    }

    @Test
    void testAuthFailure() {
        given()
                .formParam("login", "admin")
                .formParam("pass", "wrongpassword")
                .when().post("/annuaire")
                .then()
                .statusCode(200)
                .body(containsString("Erreur"));
    }
}