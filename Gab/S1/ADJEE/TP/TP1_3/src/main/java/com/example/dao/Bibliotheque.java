package com.example.dao;

import com.example.model.Livre;
import jakarta.enterprise.context.ApplicationScoped;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;


@ApplicationScoped
public class Bibliotheque {

    HashMap<String,Livre> lesLivres = new HashMap<>();

    public void addLivre(String titre, String auteur, int nbExemplaires){
        Livre newL = new Livre(titre,auteur,nbExemplaires);
        lesLivres.put(newL.getTitre(),newL);
    }
    public Livre rechercherParTitre(String titre){
        return lesLivres.get(titre);
    }
    public void mettreAJourNbreExemplaire(String titre, int nbExemplaires){
        Livre livre = lesLivres.get(titre);
        if (livre != null){
            livre.setNbExemplaires(nbExemplaires);
        }
    }
    public List<Livre> obtenirListe(){
        return new ArrayList<>(lesLivres.values());
    }
    public void supprimerLivre(String titre){
        lesLivres.remove(titre);
    }

}
