package org.acme.tmdb;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.ServiceUnavailableException;
import org.acme.tmdb.cache.ReponseTmdbDao;
import org.acme.tmdb.dto.Acteur;
import org.acme.tmdb.dto.Film;
import org.acme.tmdb.dto.Personne;
import org.jboss.logging.Logger;

import java.util.List;

/**
 * Logique metier du TP3.
 *
 * Exercice 4 : pour CHAQUE demande venant de React :
 *   1. on essaie d'interroger TMDB
 *   2. si ca marche, on met a jour la base locale
 *   3. on repond TOUJOURS a partir de la base locale
 *      (donc si TMDB est injoignable, on renvoie la derniere reponse connue)
 */
@ApplicationScoped
public class CinemaService {

    private static final Logger LOG = Logger.getLogger(CinemaService.class);

    @Inject
    TmdbClient tmdb;

    @Inject
    ReponseTmdbDao dao;

    @Inject
    ObjectMapper json; // convertit objet Java <-> texte JSON

    public List<Film> filmsALAffiche() {
        return viaBaseLocale("films-a-l-affiche", new TypeReference<>() {}, () -> tmdb.filmsALAffiche());
    }

    public List<Acteur> distribution(int filmId) {
        return viaBaseLocale("distribution-" + filmId, new TypeReference<>() {}, () -> tmdb.distribution(filmId));
    }

    public Personne personne(int personneId) {
        return viaBaseLocale("personne-" + personneId, new TypeReference<>() {}, () -> tmdb.personne(personneId));
    }

    // ---- Les enchainements demandes par l'exercice 2 ----

    public Film premierFilm() {
        List<Film> films = filmsALAffiche();
        if (films.isEmpty()) throw new NotFoundException("Aucun film a l'affiche");
        return films.get(0);
    }

    public List<Acteur> distributionDuPremierFilm() {
        return distribution(premierFilm().id());
    }

    public Personne premierePersonneDuPremierFilm() {
        List<Acteur> distribution = distributionDuPremierFilm();
        if (distribution.isEmpty()) throw new NotFoundException("Distribution vide");
        return personne(distribution.get(0).id());
    }

    // ---- Mecanique de l'exercice 4 ----

    @FunctionalInterface
    interface AppelTmdb<T> {
        T appeler() throws Exception;
    }

    private <T> T viaBaseLocale(String cle, TypeReference<T> type, AppelTmdb<T> appel) {
        try {
            T reponse = appel.appeler();                         // 1. requete vers TMDB
            dao.sauvegarder(cle, json.writeValueAsString(reponse)); // 2. mise a jour BDD
        } catch (Exception e) {
            LOG.warnf("TMDB indisponible pour '%s' (%s) -> reponse depuis la base locale", cle, e.getMessage());
        }
        String stocke = dao.lire(cle)                            // 3. lecture BDD
                .orElseThrow(() -> new ServiceUnavailableException(
                        "TMDB injoignable et aucune donnee locale pour " + cle + " (cle API configuree ?)"));
        try {
            return json.readValue(stocke, type);
        } catch (Exception e) {
            throw new IllegalStateException("Donnee locale illisible pour " + cle, e);
        }
    }
}
