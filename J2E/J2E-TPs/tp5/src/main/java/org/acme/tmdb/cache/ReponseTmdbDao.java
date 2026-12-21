package org.acme.tmdb.cache;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * TP3 - Exercice 4 : DAO (Data Access Object).
 * C'est la seule classe qui parle a la base de donnees locale.
 */
@ApplicationScoped
public class ReponseTmdbDao {

    /** Insere ou met a jour la reponse associee a cette cle. */
    @Transactional
    public void sauvegarder(String cle, String json) {
        ReponseTmdb reponse = ReponseTmdb.findById(cle);
        if (reponse == null) {
            reponse = new ReponseTmdb();
            reponse.cle = cle;
            reponse.persist();
        }
        reponse.json = json;
        reponse.miseAJour = LocalDateTime.now();
    }

    /** Lit la reponse stockee pour cette cle (vide si jamais enregistree). */
    public Optional<String> lire(String cle) {
        return ReponseTmdb.<ReponseTmdb>findByIdOptional(cle).map(r -> r.json);
    }
}
