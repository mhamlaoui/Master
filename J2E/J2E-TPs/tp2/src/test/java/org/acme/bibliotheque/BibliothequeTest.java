package org.acme.bibliotheque;

import io.quarkus.test.TestTransaction;
import io.quarkus.test.junit.QuarkusTest;
import jakarta.inject.Inject;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@QuarkusTest
class BibliothequeTest {

    @Inject
    Bibliotheque bibliotheque;

    @Test
    @TestTransaction // tout le test dans une transaction (annulee a la fin)
    void ajouterRechercherModifierSupprimer() {
        bibliotheque.addLivre("Germinal", "Zola", 3);
        Livre livre = bibliotheque.rechercherParTitre("Germinal");
        assertNotNull(livre);
        assertEquals("Zola", livre.getAuteur());

        bibliotheque.mettreAJourNbreExemplaires("Germinal", 7);
        assertEquals(7, bibliotheque.rechercherParTitre("Germinal").getNbExemplaires());

        bibliotheque.supprimerLivre("Germinal");
        assertNull(bibliotheque.rechercherParTitre("Germinal"));
    }
}
