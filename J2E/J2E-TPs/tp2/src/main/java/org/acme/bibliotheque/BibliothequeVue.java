package org.acme.bibliotheque;

import java.util.List;

// Cette classe construit les pages HTML.
public class BibliothequeVue {
    public static String afficher(List<Livre> livres) {
        String html = "<h1>Bibliotheque</h1>";

        html += "<h2>Ajouter un livre</h2>"
                + "<form method='post' action='/bibliotheque'>"
                + "<label>Titre : <input name='titre' required></label><br>"
                + "<label>Auteur : <input name='auteur' required></label><br>"
                + "<label>Nombre d'exemplaires : <input type='number' name='nbExemplaires' min='0' value='1' required></label><br>"
                + "<button>Ajouter</button></form>";

        html += "<h2>Rechercher par titre</h2>"
                + "<form method='get' action='/bibliotheque/recherche'>"
                + "<label>Titre : <input name='titre' required></label>"
                + "<button>Rechercher</button></form>";

        html += "<h2>Liste des livres</h2>";
        if (livres.isEmpty()) {
            html += "<p>Aucun livre enregistre.</p>";
        } else {
            html += "<table><tr><th>Titre</th><th>Auteur</th><th>Exemplaires</th><th>Actions</th></tr>";
            for (Livre livre : livres) {
                String titre = echapper(livre.getTitre());
                html += "<tr><td>" + titre + "</td>"
                        + "<td>" + echapper(livre.getAuteur()) + "</td>"
                        + "<td>" + livre.getNbExemplaires() + "</td><td>";

                html += "<form method='post' action='/bibliotheque/modifier'>"
                        + "<input type='hidden' name='titre' value='" + titre + "'>"
                        + "<label>Nouveau nombre : <input type='number' name='nbExemplaires' min='0' required value='"
                        + livre.getNbExemplaires() + "'></label>"
                        + "<button>Modifier</button></form>";

                html += "<form method='post' action='/bibliotheque/supprimer'>"
                        + "<input type='hidden' name='titre' value='" + titre + "'>"
                        + "<button>Supprimer</button></form></td></tr>";
            }
            html += "</table>";
        }
        return page(html);
    }

    public static String resultat(Livre livre) {
        String html = "<h1>Resultat de recherche</h1>"
                + "<p>Titre : " + echapper(livre.getTitre()) + "</p>"
                + "<p>Auteur : " + echapper(livre.getAuteur()) + "</p>"
                + "<p>Exemplaires : " + livre.getNbExemplaires() + "</p>"
                + "<a href='/bibliotheque'>Retour a la bibliotheque</a>";
        return page(html);
    }


    private static String page(String contenu) {
        return "<!DOCTYPE html><html lang='fr'><head><meta charset='UTF-8'>"
                + "<title>Bibliotheque</title></head><body>" + contenu + "</body></html>";
    }

    // Les caracteres speciaux doivent etre affiches comme du texte.
    private static String echapper(String texte) {
        return texte.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }
}
