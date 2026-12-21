package org.acme.tmdb.cache;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;

import java.time.LocalDateTime;

/**
 * TP3 - Exercice 4 : une reponse de TMDB stockee en base locale.
 * cle  = quelle requete (ex : "films-a-l-affiche", "distribution-550", "personne-287")
 * json = la reponse (au format JSON)
 */
@Entity
public class ReponseTmdb extends PanacheEntityBase {

    @Id
    public String cle;

    @Lob
    @Column(nullable = false)
    public String json;

    public LocalDateTime miseAJour;
}
