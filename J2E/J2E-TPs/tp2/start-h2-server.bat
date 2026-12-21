@echo off
REM TP2 Exercice 2 : lance un serveur de base de donnees H2 externe.
REM  - port TCP 9092 : utilise par Quarkus (jdbc:h2:tcp://localhost:9092/~/bibliotheque)
REM  - port web 8082 : console H2 pour voir les tables  -> http://localhost:8082
REM    (JDBC URL dans la console : jdbc:h2:tcp://localhost:9092/~/bibliotheque , user sa , mdp sa)
REM Laissez cette fenetre ouverte pendant que vous utilisez l'application.
set H2_JAR=%USERPROFILE%\tools\h2\bin\h2-2.4.240.jar
java -cp "%H2_JAR%" org.h2.tools.Server -tcp -tcpPort 9092 -web -webPort 8082 -ifNotExists
pause
