package org.acme.bibliotheque;

import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import java.util.List;

/**
 * TP2 : la Bibliotheque devient un repository.
 * Elle ne garde plus les livres dans une HashMap : tout est stocke en base
 * grace a l'EntityManager (JPA), que Panache nous donne via getEntityManager().
 *
 * @Transactional : obligatoire pour toute methode qui MODIFIE la base
 * (ajout, mise a jour, suppression).
 */
@ApplicationScoped
public class Bibliotheque implements PanacheRepository<Livre> {

    @Transactional
    public void addLivre(String titre, String auteur, int nbExemplaires) {
        Livre existant = rechercherParTitre(titre);
        if (existant != null) {
            // Meme comportement que la HashMap du TP1 : on remplace les infos
            existant.setAuteur(auteur);
            existant.setNbExemplaires(nbExemplaires);
            return;
        }
        EntityManager em = getEntityManager();
        em.persist(new Livre(titre, auteur, nbExemplaires)); // INSERT INTO Livre ...
    }

    public Livre rechercherParTitre(String titre) {
        // SELECT * FROM Livre WHERE titre = ?
        return find("titre", titre).firstResult();
    }

    @Transactional
    public void mettreAJourNbreExemplaires(String titre, int nbExemplaires) {
        Livre livre = rechercherParTitre(titre);
        if (livre != null) {
            // Pas besoin d'appeler "save" : l'entite est geree par l'EntityManager,
            // la modification est ecrite en base a la fin de la transaction.
            livre.setNbExemplaires(nbExemplaires);
        }
    }

    public List<Livre> obtenirListe() {
        return listAll();
    }

    @Transactional
    public void supprimerLivre(String titre) {
        delete("titre", titre); // DELETE FROM Livre WHERE titre = ?
    }
}
