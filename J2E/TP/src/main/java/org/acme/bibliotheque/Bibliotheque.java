package org.acme.bibliotheque;

import jakarta.enterprise.context.ApplicationScoped;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

@ApplicationScoped
public class Bibliotheque {
    private final HashMap<String, Livre> livres = new HashMap<>();

    public synchronized void addLivre(String titre, String auteur, int nbExemplaires) {
        livres.put(titre, new Livre(titre, auteur, nbExemplaires));
    }

    public synchronized Livre rechercherParTitre(String titre) {
        return livres.get(titre);
    }

    public synchronized void mettreAJourNbreExemplaires(String titre, int nbExemplaires) {
        Livre livre = livres.get(titre);
        if (livre != null) {
            livre.setNbExemplaires(nbExemplaires);
        }
    }

    public synchronized List<Livre> obtenirListe() {
        return new ArrayList<>(livres.values());
    }

    public synchronized void supprimerLivre(String titre) {
        livres.remove(titre);
    }
}
