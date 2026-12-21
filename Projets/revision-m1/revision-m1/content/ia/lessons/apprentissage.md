## Pourquoi « apprendre » ?

Un réseau de 78 601 paramètres ne se règle pas à la main. On procède comme un élève qui s’entraîne : on lui montre des exemples dont on connaît la bonne réponse, on **mesure à quel point il se trompe**, puis on **ajuste un peu** chaque poids dans le sens qui réduit l’erreur. On recommence des milliers de fois. Toute cette leçon répond à deux questions : *comment mesurer l’erreur ?* (la perte) et *comment savoir dans quel sens tourner chaque bouton ?* (le gradient).

## Mesurer l’erreur : fonctions de perte

Pour pouvoir améliorer le modèle, il faut d’abord **chiffrer** son erreur par un nombre positif : 0 quand il a parfaitement raison, et d’autant plus grand qu’il se trompe. Deux mots à ne pas confondre :

- la **perte** $L(\hat y, y)$ mesure l’erreur sur **un seul exemple**, en comparant la prédiction $\hat y$ (« y chapeau ») à la bonne réponse $y$ ;
- le **coût** $J(W)$ est la **moyenne des pertes** sur les $m$ exemples d’entraînement. Il dépend des poids $W$ : changer les poids change les prédictions, donc le coût.

On note $\hat y^{(k)}$ et $y^{(k)}$ la prédiction et la bonne réponse pour le $k$-ième exemple :

$$
J(W) = \frac{1}{m}\sum_{k=1}^m L\big(\hat y^{(k)}, y^{(k)}\big), \qquad W^* = \arg\min_W J(W)
$$

| Tâche | Perte | Remarque |
|---|---|---|
| **régression** | erreur quadratique $L = \tfrac12 (\hat y - y)^2$ | le $\tfrac12$ rend la dérivée propre : $dL/d\hat y = \hat y - y$ |
| **classification binaire** | entropie croisée $L = -[\,y \ln \hat y + (1 - y)\ln(1 - \hat y)\,]$ | un seul terme survit : $-\ln \hat y$ si $y = 1$, $-\ln(1 - \hat y)$ si $y = 0$ |

> [!warn] Conventions
> La diapositive du cours 3 écrit $L = (\hat y - y)^2$ sans le $\tfrac12$ et « log » pour le logarithme népérien ; le polycopié et les TD utilisent $\tfrac12$ (et $\tfrac{1}{2m}$ pour la MSE moyenne). Toujours reprendre la convention de l’énoncé.

| $y$ | $\hat y$ | Quadratique | Entropie croisée |
|---|---|---|---|
| 1 | 0,8 | 0,0200 | $-\ln 0{,}8 = 0{,}2231$ |
| 1 | 0,5 | 0,1250 | $-\ln 0{,}5 = 0{,}6931$ |
| 1 | 0,1 | 0,4050 | $-\ln 0{,}1 = 2{,}3026$ |
| 0 | 0,3 | 0,0450 | $-\ln 0{,}7 = 0{,}3567$ |
| 0 | 0,9 | 0,4050 | $-\ln 0{,}1 = 2{,}3026$ |

```svg Pour un exemple de classe 1 : plus la prédiction ŷ s’éloigne de 1, plus la perte monte ; l’entropie croisée part à l’infini quand ŷ tend vers 0
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 265" width="440"><path d="M50,220 L420,220" class="ln"/><path d="M50,220 L50,10" class="ln"/><text x="42" y="157.33333333333334" text-anchor="end" class="small">1</text><text x="42" y="90.66666666666669" text-anchor="end" class="small">2</text><text x="42" y="24.0" text-anchor="end" class="small">3</text><text x="50" y="236" text-anchor="middle" class="small">0</text><text x="230.0" y="236" text-anchor="middle" class="small">0,5</text><text x="410" y="236" text-anchor="middle" class="small">1</text><path d="M53.6,187.3 L57.2,188.0 L60.8,188.6 L64.4,189.3 L68.0,189.9 L71.6,190.5 L75.2,191.2 L78.8,191.8 L82.4,192.4 L86.0,193.0 L89.6,193.6 L93.2,194.2 L96.8,194.8 L100.4,195.3 L104.0,195.9 L107.6,196.5 L111.2,197.0 L114.8,197.6 L118.4,198.1 L122.0,198.7 L125.6,199.2 L129.2,199.7 L132.8,200.2 L136.4,200.7 L140.0,201.2 L143.6,201.7 L147.2,202.2 L150.8,202.7 L154.4,203.2 L158.0,203.7 L161.6,204.1 L165.2,204.6 L168.8,205.0 L172.4,205.5 L176.0,205.9 L179.6,206.3 L183.2,206.8 L186.8,207.2 L190.4,207.6 L194.0,208.0 L197.6,208.4 L201.2,208.8 L204.8,209.2 L208.4,209.5 L212.0,209.9 L215.6,210.3 L219.2,210.6 L222.8,211.0 L226.4,211.3 L230.0,211.7 L233.6,212.0 L237.2,212.3 L240.8,212.6 L244.4,212.9 L248.0,213.2 L251.6,213.5 L255.2,213.8 L258.8,214.1 L262.4,214.4 L266.0,214.7 L269.6,214.9 L273.2,215.2 L276.8,215.4 L280.4,215.7 L284.0,215.9 L287.6,216.1 L291.2,216.4 L294.8,216.6 L298.4,216.8 L302.0,217.0 L305.6,217.2 L309.2,217.4 L312.8,217.6 L316.4,217.7 L320.0,217.9 L323.6,218.1 L327.2,218.2 L330.8,218.4 L334.4,218.5 L338.0,218.7 L341.6,218.8 L345.2,218.9 L348.8,219.0 L352.4,219.1 L356.0,219.2 L359.6,219.3 L363.2,219.4 L366.8,219.5 L370.4,219.6 L374.0,219.7 L377.6,219.7 L381.2,219.8 L384.8,219.8 L388.4,219.9 L392.0,219.9 L395.6,219.9 L399.2,220.0 L402.8,220.0 L406.4,220.0 L410.0,220.0" class="ln-ok"/><path d="M68.0,20.3 L68.4,21.6 L68.7,22.9 L69.1,24.2 L69.4,25.4 L69.8,26.6 L70.2,27.8 L70.5,29.0 L70.9,30.2 L71.2,31.3 L71.6,32.4 L72.0,33.5 L72.3,34.6 L72.7,35.7 L73.0,36.7 L73.4,37.8 L73.8,38.8 L74.1,39.8 L74.5,40.8 L74.8,41.8 L75.2,42.7 L75.6,43.7 L75.9,44.6 L76.3,45.5 L76.6,46.4 L77.0,47.3 L77.4,48.2 L77.7,49.1 L78.1,49.9 L78.4,50.8 L78.8,51.6 L79.2,52.4 L79.5,53.3 L79.9,54.1 L80.2,54.9 L80.6,55.7 L81.0,56.4 L81.3,57.2 L81.7,58.0 L82.0,58.7 L82.4,59.5 L82.8,60.2 L83.1,60.9 L83.5,61.7 L83.8,62.4 L84.2,63.1 L84.6,63.8 L84.9,64.5 L85.3,65.1 L85.6,65.8 L86.0,66.5 L86.4,67.2 L86.7,67.8 L87.1,68.5 L87.4,69.1 L87.8,69.7 L88.2,70.4 L88.5,71.0 L88.9,71.6 L89.2,72.2 L89.6,72.8 L90.0,73.5 L90.3,74.0 L90.7,74.6 L91.0,75.2 L91.4,75.8 L91.8,76.4 L92.1,77.0 L92.5,77.5 L92.8,78.1 L93.2,78.6 L93.6,79.2 L93.9,79.8 L94.3,80.3 L94.6,80.8 L95.0,81.4 L95.4,81.9 L95.7,82.4 L96.1,83.0 L96.4,83.5 L96.8,84.0 L97.2,84.5 L97.5,85.0 L97.9,85.5 L98.2,86.0 L98.6,86.5 L99.0,87.0 L99.3,87.5 L99.7,88.0 L100.0,88.4 L100.4,88.9 L100.8,89.4 L101.1,89.9 L101.5,90.3 L101.8,90.8 L102.2,91.3 L102.6,91.7 L102.9,92.2 L103.3,92.6 L103.6,93.1 L104.0,93.5 L104.4,94.0 L104.7,94.4 L105.1,94.8 L105.4,95.3 L105.8,95.7 L106.2,96.1 L106.5,96.6 L106.9,97.0 L107.2,97.4 L107.6,97.8 L108.0,98.2 L108.3,98.7 L108.7,99.1 L109.0,99.5 L109.4,99.9 L109.8,100.3 L110.1,100.7 L110.5,101.1 L110.8,101.5 L111.2,101.9 L111.6,102.3 L111.9,102.6 L112.3,103.0 L112.6,103.4 L113.0,103.8 L113.4,104.2 L113.7,104.6 L114.1,104.9 L114.4,105.3 L114.8,105.7 L115.2,106.0 L115.5,106.4 L115.9,106.8 L116.2,107.1 L116.6,107.5 L117.0,107.9 L117.3,108.2 L117.7,108.6 L118.0,108.9 L118.4,109.3 L118.8,109.6 L119.1,110.0 L119.5,110.3 L119.8,110.7 L120.2,111.0 L120.6,111.4 L120.9,111.7 L121.3,112.0 L121.6,112.4 L122.0,112.7 L122.4,113.0 L122.7,113.4 L123.1,113.7 L123.4,114.0 L123.8,114.4 L124.2,114.7 L124.5,115.0 L124.9,115.3 L125.2,115.6 L125.6,116.0 L126.0,116.3 L126.3,116.6 L126.7,116.9 L127.0,117.2 L127.4,117.5 L127.8,117.8 L128.1,118.1 L128.5,118.4 L128.8,118.8 L129.2,119.1 L129.6,119.4 L129.9,119.7 L130.3,120.0 L130.6,120.3 L131.0,120.6 L131.4,120.9 L131.7,121.1 L132.1,121.4 L132.4,121.7 L132.8,122.0 L133.2,122.3 L133.5,122.6 L133.9,122.9 L134.2,123.2 L134.6,123.5 L135.0,123.7 L135.3,124.0 L135.7,124.3 L136.0,124.6 L136.4,124.9 L136.8,125.1 L137.1,125.4 L137.5,125.7 L137.8,126.0 L138.2,126.2 L138.6,126.5 L138.9,126.8 L139.3,127.0 L139.6,127.3 L140.0,127.6 L140.4,127.8 L140.7,128.1 L141.1,128.4 L141.4,128.6 L141.8,128.9 L142.2,129.2 L142.5,129.4 L142.9,129.7 L143.2,129.9 L143.6,130.2 L144.0,130.5 L144.3,130.7 L144.7,131.0 L145.0,131.2 L145.4,131.5 L145.8,131.7 L146.1,132.0 L146.5,132.2 L146.8,132.5 L147.2,132.7 L147.6,133.0 L147.9,133.2 L148.3,133.4 L148.6,133.7 L149.0,133.9 L149.4,134.2 L149.7,134.4 L150.1,134.7 L150.4,134.9 L150.8,135.1 L151.2,135.4 L151.5,135.6 L151.9,135.8 L152.2,136.1 L152.6,136.3 L153.0,136.5 L153.3,136.8 L153.7,137.0 L154.0,137.2 L154.4,137.5 L154.8,137.7 L155.1,137.9 L155.5,138.2 L155.8,138.4 L156.2,138.6 L156.6,138.8 L156.9,139.1 L157.3,139.3 L157.6,139.5 L158.0,139.7 L158.4,140.0 L158.7,140.2 L159.1,140.4 L159.4,140.6 L159.8,140.8 L160.2,141.1 L160.5,141.3 L160.9,141.5 L161.2,141.7 L161.6,141.9 L162.0,142.1 L162.3,142.3 L162.7,142.6 L163.0,142.8 L163.4,143.0 L163.8,143.2 L164.1,143.4 L164.5,143.6 L164.8,143.8 L165.2,144.0 L165.6,144.2 L165.9,144.5 L166.3,144.7 L166.6,144.9 L167.0,145.1 L167.4,145.3 L167.7,145.5 L168.1,145.7 L168.4,145.9 L168.8,146.1 L169.2,146.3 L169.5,146.5 L169.9,146.7 L170.2,146.9 L170.6,147.1 L171.0,147.3 L171.3,147.5 L171.7,147.7 L172.0,147.9 L172.4,148.1 L172.8,148.3 L173.1,148.5 L173.5,148.7 L173.8,148.9 L174.2,149.1 L174.6,149.2 L174.9,149.4 L175.3,149.6 L175.6,149.8 L176.0,150.0 L176.4,150.2 L176.7,150.4 L177.1,150.6 L177.4,150.8 L177.8,151.0 L178.2,151.1 L178.5,151.3 L178.9,151.5 L179.2,151.7 L179.6,151.9 L180.0,152.1 L180.3,152.3 L180.7,152.4 L181.0,152.6 L181.4,152.8 L181.8,153.0 L182.1,153.2 L182.5,153.4 L182.8,153.5 L183.2,153.7 L183.6,153.9 L183.9,154.1 L184.3,154.3 L184.6,154.4 L185.0,154.6 L185.4,154.8 L185.7,155.0 L186.1,155.1 L186.4,155.3 L186.8,155.5 L187.2,155.7 L187.5,155.8 L187.9,156.0 L188.2,156.2 L188.6,156.4 L189.0,156.5 L189.3,156.7 L189.7,156.9 L190.0,157.1 L190.4,157.2 L190.8,157.4 L191.1,157.6 L191.5,157.7 L191.8,157.9 L192.2,158.1 L192.6,158.2 L192.9,158.4 L193.3,158.6 L193.6,158.7 L194.0,158.9 L194.4,159.1 L194.7,159.2 L195.1,159.4 L195.4,159.6 L195.8,159.7 L196.2,159.9 L196.5,160.1 L196.9,160.2 L197.2,160.4 L197.6,160.6 L198.0,160.7 L198.3,160.9 L198.7,161.0 L199.0,161.2 L199.4,161.4 L199.8,161.5 L200.1,161.7 L200.5,161.8 L200.8,162.0 L201.2,162.2 L201.6,162.3 L201.9,162.5 L202.3,162.6 L202.6,162.8 L203.0,163.0 L203.4,163.1 L203.7,163.3 L204.1,163.4 L204.4,163.6 L204.8,163.7 L205.2,163.9 L205.5,164.0 L205.9,164.2 L206.2,164.4 L206.6,164.5 L207.0,164.7 L207.3,164.8 L207.7,165.0 L208.0,165.1 L208.4,165.3 L208.8,165.4 L209.1,165.6 L209.5,165.7 L209.8,165.9 L210.2,166.0 L210.6,166.2 L210.9,166.3 L211.3,166.5 L211.6,166.6 L212.0,166.8 L212.4,166.9 L212.7,167.1 L213.1,167.2 L213.4,167.4 L213.8,167.5 L214.2,167.6 L214.5,167.8 L214.9,167.9 L215.2,168.1 L215.6,168.2 L216.0,168.4 L216.3,168.5 L216.7,168.7 L217.0,168.8 L217.4,169.0 L217.8,169.1 L218.1,169.2 L218.5,169.4 L218.8,169.5 L219.2,169.7 L219.6,169.8 L219.9,169.9 L220.3,170.1 L220.6,170.2 L221.0,170.4 L221.4,170.5 L221.7,170.7 L222.1,170.8 L222.4,170.9 L222.8,171.1 L223.2,171.2 L223.5,171.3 L223.9,171.5 L224.2,171.6 L224.6,171.8 L225.0,171.9 L225.3,172.0 L225.7,172.2 L226.0,172.3 L226.4,172.4 L226.8,172.6 L227.1,172.7 L227.5,172.9 L227.8,173.0 L228.2,173.1 L228.6,173.3 L228.9,173.4 L229.3,173.5 L229.6,173.7 L230.0,173.8 L230.4,173.9 L230.7,174.1 L231.1,174.2 L231.4,174.3 L231.8,174.5 L232.2,174.6 L232.5,174.7 L232.9,174.8 L233.2,175.0 L233.6,175.1 L234.0,175.2 L234.3,175.4 L234.7,175.5 L235.0,175.6 L235.4,175.8 L235.8,175.9 L236.1,176.0 L236.5,176.1 L236.8,176.3 L237.2,176.4 L237.6,176.5 L237.9,176.7 L238.3,176.8 L238.6,176.9 L239.0,177.0 L239.4,177.2 L239.7,177.3 L240.1,177.4 L240.4,177.5 L240.8,177.7 L241.2,177.8 L241.5,177.9 L241.9,178.1 L242.2,178.2 L242.6,178.3 L243.0,178.4 L243.3,178.5 L243.7,178.7 L244.0,178.8 L244.4,178.9 L244.8,179.0 L245.1,179.2 L245.5,179.3 L245.8,179.4 L246.2,179.5 L246.6,179.7 L246.9,179.8 L247.3,179.9 L247.6,180.0 L248.0,180.1 L248.4,180.3 L248.7,180.4 L249.1,180.5 L249.4,180.6 L249.8,180.7 L250.2,180.9 L250.5,181.0 L250.9,181.1 L251.2,181.2 L251.6,181.3 L252.0,181.5 L252.3,181.6 L252.7,181.7 L253.0,181.8 L253.4,181.9 L253.8,182.1 L254.1,182.2 L254.5,182.3 L254.8,182.4 L255.2,182.5 L255.6,182.6 L255.9,182.8 L256.3,182.9 L256.6,183.0 L257.0,183.1 L257.4,183.2 L257.7,183.3 L258.1,183.5 L258.4,183.6 L258.8,183.7 L259.2,183.8 L259.5,183.9 L259.9,184.0 L260.2,184.1 L260.6,184.3 L261.0,184.4 L261.3,184.5 L261.7,184.6 L262.0,184.7 L262.4,184.8 L262.8,184.9 L263.1,185.1 L263.5,185.2 L263.8,185.3 L264.2,185.4 L264.6,185.5 L264.9,185.6 L265.3,185.7 L265.6,185.8 L266.0,185.9 L266.4,186.1 L266.7,186.2 L267.1,186.3 L267.4,186.4 L267.8,186.5 L268.2,186.6 L268.5,186.7 L268.9,186.8 L269.2,186.9 L269.6,187.0 L270.0,187.2 L270.3,187.3 L270.7,187.4 L271.0,187.5 L271.4,187.6 L271.8,187.7 L272.1,187.8 L272.5,187.9 L272.8,188.0 L273.2,188.1 L273.6,188.2 L273.9,188.3 L274.3,188.5 L274.6,188.6 L275.0,188.7 L275.4,188.8 L275.7,188.9 L276.1,189.0 L276.4,189.1 L276.8,189.2 L277.2,189.3 L277.5,189.4 L277.9,189.5 L278.2,189.6 L278.6,189.7 L279.0,189.8 L279.3,189.9 L279.7,190.0 L280.0,190.1 L280.4,190.2 L280.8,190.4 L281.1,190.5 L281.5,190.6 L281.8,190.7 L282.2,190.8 L282.6,190.9 L282.9,191.0 L283.3,191.1 L283.6,191.2 L284.0,191.3 L284.4,191.4 L284.7,191.5 L285.1,191.6 L285.4,191.7 L285.8,191.8 L286.2,191.9 L286.5,192.0 L286.9,192.1 L287.2,192.2 L287.6,192.3 L288.0,192.4 L288.3,192.5 L288.7,192.6 L289.0,192.7 L289.4,192.8 L289.8,192.9 L290.1,193.0 L290.5,193.1 L290.8,193.2 L291.2,193.3 L291.6,193.4 L291.9,193.5 L292.3,193.6 L292.6,193.7 L293.0,193.8 L293.4,193.9 L293.7,194.0 L294.1,194.1 L294.4,194.2 L294.8,194.3 L295.2,194.4 L295.5,194.5 L295.9,194.6 L296.2,194.7 L296.6,194.8 L297.0,194.9 L297.3,195.0 L297.7,195.1 L298.0,195.2 L298.4,195.3 L298.8,195.4 L299.1,195.5 L299.5,195.6 L299.8,195.6 L300.2,195.7 L300.6,195.8 L300.9,195.9 L301.3,196.0 L301.6,196.1 L302.0,196.2 L302.4,196.3 L302.7,196.4 L303.1,196.5 L303.4,196.6 L303.8,196.7 L304.2,196.8 L304.5,196.9 L304.9,197.0 L305.2,197.1 L305.6,197.2 L306.0,197.3 L306.3,197.4 L306.7,197.4 L307.0,197.5 L307.4,197.6 L307.8,197.7 L308.1,197.8 L308.5,197.9 L308.8,198.0 L309.2,198.1 L309.6,198.2 L309.9,198.3 L310.3,198.4 L310.6,198.5 L311.0,198.6 L311.4,198.7 L311.7,198.7 L312.1,198.8 L312.4,198.9 L312.8,199.0 L313.2,199.1 L313.5,199.2 L313.9,199.3 L314.2,199.4 L314.6,199.5 L315.0,199.6 L315.3,199.7 L315.7,199.7 L316.0,199.8 L316.4,199.9 L316.8,200.0 L317.1,200.1 L317.5,200.2 L317.8,200.3 L318.2,200.4 L318.6,200.5 L318.9,200.6 L319.3,200.6 L319.6,200.7 L320.0,200.8 L320.4,200.9 L320.7,201.0 L321.1,201.1 L321.4,201.2 L321.8,201.3 L322.2,201.4 L322.5,201.4 L322.9,201.5 L323.2,201.6 L323.6,201.7 L324.0,201.8 L324.3,201.9 L324.7,202.0 L325.0,202.1 L325.4,202.1 L325.8,202.2 L326.1,202.3 L326.5,202.4 L326.8,202.5 L327.2,202.6 L327.6,202.7 L327.9,202.7 L328.3,202.8 L328.6,202.9 L329.0,203.0 L329.4,203.1 L329.7,203.2 L330.1,203.3 L330.4,203.4 L330.8,203.4 L331.2,203.5 L331.5,203.6 L331.9,203.7 L332.2,203.8 L332.6,203.9 L333.0,203.9 L333.3,204.0 L333.7,204.1 L334.0,204.2 L334.4,204.3 L334.8,204.4 L335.1,204.5 L335.5,204.5 L335.8,204.6 L336.2,204.7 L336.6,204.8 L336.9,204.9 L337.3,205.0 L337.6,205.0 L338.0,205.1 L338.4,205.2 L338.7,205.3 L339.1,205.4 L339.4,205.5 L339.8,205.5 L340.2,205.6 L340.5,205.7 L340.9,205.8 L341.2,205.9 L341.6,206.0 L342.0,206.0 L342.3,206.1 L342.7,206.2 L343.0,206.3 L343.4,206.4 L343.8,206.4 L344.1,206.5 L344.5,206.6 L344.8,206.7 L345.2,206.8 L345.6,206.9 L345.9,206.9 L346.3,207.0 L346.6,207.1 L347.0,207.2 L347.4,207.3 L347.7,207.3 L348.1,207.4 L348.4,207.5 L348.8,207.6 L349.2,207.7 L349.5,207.7 L349.9,207.8 L350.2,207.9 L350.6,208.0 L351.0,208.1 L351.3,208.1 L351.7,208.2 L352.0,208.3 L352.4,208.4 L352.8,208.5 L353.1,208.5 L353.5,208.6 L353.8,208.7 L354.2,208.8 L354.6,208.9 L354.9,208.9 L355.3,209.0 L355.6,209.1 L356.0,209.2 L356.4,209.2 L356.7,209.3 L357.1,209.4 L357.4,209.5 L357.8,209.6 L358.2,209.6 L358.5,209.7 L358.9,209.8 L359.2,209.9 L359.6,209.9 L360.0,210.0 L360.3,210.1 L360.7,210.2 L361.0,210.3 L361.4,210.3 L361.8,210.4 L362.1,210.5 L362.5,210.6 L362.8,210.6 L363.2,210.7 L363.6,210.8 L363.9,210.9 L364.3,210.9 L364.6,211.0 L365.0,211.1 L365.4,211.2 L365.7,211.3 L366.1,211.3 L366.4,211.4 L366.8,211.5 L367.2,211.6 L367.5,211.6 L367.9,211.7 L368.2,211.8 L368.6,211.9 L369.0,211.9 L369.3,212.0 L369.7,212.1 L370.0,212.2 L370.4,212.2 L370.8,212.3 L371.1,212.4 L371.5,212.5 L371.8,212.5 L372.2,212.6 L372.6,212.7 L372.9,212.8 L373.3,212.8 L373.6,212.9 L374.0,213.0 L374.4,213.0 L374.7,213.1 L375.1,213.2 L375.4,213.3 L375.8,213.3 L376.2,213.4 L376.5,213.5 L376.9,213.6 L377.2,213.6 L377.6,213.7 L378.0,213.8 L378.3,213.9 L378.7,213.9 L379.0,214.0 L379.4,214.1 L379.8,214.2 L380.1,214.2 L380.5,214.3 L380.8,214.4 L381.2,214.4 L381.6,214.5 L381.9,214.6 L382.3,214.7 L382.6,214.7 L383.0,214.8 L383.4,214.9 L383.7,214.9 L384.1,215.0 L384.4,215.1 L384.8,215.2 L385.2,215.2 L385.5,215.3 L385.9,215.4 L386.2,215.4 L386.6,215.5 L387.0,215.6 L387.3,215.7 L387.7,215.7 L388.0,215.8 L388.4,215.9 L388.8,215.9 L389.1,216.0 L389.5,216.1 L389.8,216.2 L390.2,216.2 L390.6,216.3 L390.9,216.4 L391.3,216.4 L391.6,216.5 L392.0,216.6 L392.4,216.7 L392.7,216.7 L393.1,216.8 L393.4,216.9 L393.8,216.9 L394.2,217.0 L394.5,217.1 L394.9,217.1 L395.2,217.2 L395.6,217.3 L396.0,217.3 L396.3,217.4 L396.7,217.5 L397.0,217.6 L397.4,217.6 L397.8,217.7 L398.1,217.8 L398.5,217.8 L398.8,217.9 L399.2,218.0 L399.6,218.0 L399.9,218.1 L400.3,218.2 L400.6,218.2 L401.0,218.3 L401.4,218.4 L401.7,218.4 L402.1,218.5 L402.4,218.6 L402.8,218.7 L403.2,218.7 L403.5,218.8 L403.9,218.9 L404.2,218.9 L404.6,219.0 L405.0,219.1 L405.3,219.1 L405.7,219.2 L406.0,219.3 L406.4,219.3 L406.8,219.4 L407.1,219.5 L407.5,219.5 L407.8,219.6 L408.2,219.7 L408.6,219.7 L408.9,219.8 L409.3,219.9 L409.6,219.9 L410.0,220.0" class="ln-ko"/><text x="93.19999999999999" y="46.66666666666666" class="small t-ko">entropie croisée −ln ŷ</text><text x="68.0" y="177.33333333333331" class="small t-ok">quadratique ½(ŷ − 1)²</text><text x="424" y="224" class="small">ŷ</text><text x="230.0" y="256" text-anchor="middle" class="small">perte pour un exemple de classe y = 1</text></svg>
```

**Comment lire ce tableau.** Pour un exemple de classe 1, une prédiction de 0,1 est une grosse erreur (le modèle est presque sûr que c’est la classe 0). L’erreur quadratique lui donne $\tfrac12(0{,}1 - 1)^2 = 0{,}405$, et ne peut jamais dépasser 0,5 : elle reste **bornée**. L’entropie croisée donne $-\ln 0{,}1 = 2{,}30$, et tend vers l’infini quand $\hat y$ tend vers 0 : elle **punit très fort** un modèle sûr de lui qui se trompe. C’est pour cela qu’on la préfère en classification : une grosse erreur produit un gros gradient, donc une grosse correction.

> [!ex] Coût sur un lot
> On calcule la perte (entropie croisée) de chaque exemple, puis on fait la moyenne.
> - $(y=1, \hat y=0{,}9)$ : $y = 1$, donc $L = -\ln 0{,}9 = 0{,}1054$ ;
> - $(y=0, \hat y=0{,}2)$ : $y = 0$, donc $L = -\ln(1 - 0{,}2) = -\ln 0{,}8 = 0{,}2231$ ;
> - $(y=1, \hat y=0{,}6)$ : $L = -\ln 0{,}6 = 0{,}5108$.
>
> Coût : $J = \dfrac{0{,}1054 + 0{,}2231 + 0{,}5108}{3} = \dfrac{0{,}8393}{3} = 0{,}2798$.
>
> Autre lot, écrit sous la forme $(y\,;\,\hat y)$ : $(1\,;\,0{,}7)$, $(0\,;\,0{,}4)$, $(1\,;\,0{,}2)$.
> - Entropie croisée : $-\ln 0{,}7 = 0{,}3567$ ; $-\ln 0{,}6 = 0{,}5108$ ; $-\ln 0{,}2 = 1{,}6094$ ; moyenne $0{,}8256$.
> - Quadratique : $\tfrac12(0{,}3)^2 = 0{,}045$ ; $\tfrac12(0{,}4)^2 = 0{,}08$ ; $\tfrac12(0{,}8)^2 = 0{,}32$ ; moyenne $0{,}1483$.
>
> Les deux coûts n’ont pas la même échelle : comparer 0,8256 à 0,1483 n’a aucun sens. On compare un coût **à lui-même** au fil de l’entraînement (il doit baisser).

**Pourquoi pas Heaviside ici ?** Avec la fonction seuil, la sortie ne vaut que 0 ou 1. Deux problèmes : en cas d’erreur, l’entropie croisée vaudrait $-\ln 0 = +\infty$ ; surtout, la sortie ne bouge pas quand on modifie un poids d’un tout petit peu (elle saute d’un coup de 0 à 1), donc la dérivée est nulle et ne dit pas dans quel sens corriger. D’où deux solutions : remplacer l’échelon par la **sigmoïde** (lisse, dérivable) pour faire de la descente de gradient, ou garder l’échelon et utiliser la **règle du perceptron** (fin de ce chapitre).

## La descente de gradient

**L’image à garder** : tu es dans le brouillard sur une colline et tu veux descendre au fond de la vallée. Tu ne vois pas le fond, mais tu sens la **pente sous tes pieds** : tu fais un pas dans la direction qui descend le plus, puis tu recommences. La « colline », c’est le coût $J$ vu comme une fonction des poids ; la pente, c’est la **dérivée**.

**Pourquoi la dérivée indique-t-elle le chemin ?** La dérivée $J'(w)$ mesure de combien $J$ change quand on augmente $w$ d’un tout petit peu. Deux cas :

- $J'(w) > 0$ : augmenter $w$ fait **monter** le coût. Pour descendre, il faut donc **diminuer** $w$.
- $J'(w) < 0$ : augmenter $w$ fait **baisser** le coût. Il faut donc **augmenter** $w$.

Dans les deux cas, on va dans le sens **opposé** au signe de la dérivée, c’est-à-dire dans le sens de $-J'(w)$. Quand il y a plusieurs poids, on calcule une dérivée par poids (en gardant les autres fixes : c’est une **dérivée partielle**, notée $\partial J / \partial w_j$) et on les range dans un vecteur, le **gradient**.

Le **gradient** $\nabla J = (\partial J/\partial w_1, \partial J/\partial w_2, \dots)$ pointe dans la direction de **plus forte montée** ; on avance à l’opposé, par petits pas :

$$
W \leftarrow W - \alpha\,\nabla J(W) \iff w_j \leftarrow w_j - \alpha\,\frac{\partial J}{\partial w_j}
$$

Le **taux d’apprentissage** $\alpha$ (souvent entre 0,001 et 0,1) fixe la **longueur** du pas : le gradient donne la direction, $\alpha$ dit jusqu’où aller. Trop petit, l’apprentissage est très lent ; trop grand, on saute par-dessus le fond de la vallée et on peut même s’en éloigner (exemple ci-dessous). Le **signe moins** traduit la règle vue plus haut : si $\partial J/\partial w_j > 0$, on retire quelque chose de positif, donc $w_j$ diminue.

> [!ex] $J(w) = w^2$, départ $w = 3{,}5$
> La dérivée de $w^2$ est $J'(w) = 2w$. La règle de mise à jour devient :
>
> $$
> w \leftarrow w - \alpha \times 2w = (1 - 2\alpha)\,w
> $$
>
> À chaque pas, $w$ est donc **multiplié** par le même nombre $1 - 2\alpha$. Tout dépend de ce nombre :
>
> | $\alpha$ | $1 - 2\alpha$ | Suite | Comportement |
> |---|---|---|---|
> | 0,1 | 0,8 | 3,5 ; 2,8 ; 2,24 ; 1,792 | convergence lente |
> | 0,5 | 0 | 3,5 ; 0 ; 0 | minimum en un pas |
> | 1 | −1 | 3,5 ; −3,5 ; 3,5 | oscillation perpétuelle |
> | 1,1 | −1,2 | 3,5 ; −4,2 ; 5,04 ; −6,048 | divergence |
>
> Le minimum est en $w = 0$. On y arrive si et seulement si le facteur $1 - 2\alpha$ « rétrécit » $w$, c’est-à-dire si $|1 - 2\alpha| < 1$ : en résolvant $-1 < 1 - 2\alpha < 1$, on trouve $0 < \alpha < 1$. Pour $J = (w - c)^2$, c’est pareil : ce n’est plus $w$ mais **l’écart au minimum** $w - c$ qui est multiplié par $1 - 2\alpha$ à chaque pas.

```svg Descente de gradient sur J(w) = w² depuis w = 3,5 (point rouge) : petits pas réguliers, pas presque parfait, ou pas trop grand qui fait sauter d’un bord à l’autre de plus en plus haut
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 180" width="560"><defs><marker id="ah-gd1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><path d="M10,150 L170,150" class="ln" style="stroke-opacity:.4"/><path d="M10.0,42.0 L11.3,45.6 L12.7,49.1 L14.0,52.5 L15.3,55.9 L16.7,59.2 L18.0,62.5 L19.3,65.7 L20.7,68.9 L22.0,72.0 L23.3,75.0 L24.7,78.0 L26.0,80.9 L27.3,83.7 L28.7,86.5 L30.0,89.2 L31.3,91.9 L32.7,94.5 L34.0,97.1 L35.3,99.6 L36.7,102.0 L38.0,104.4 L39.3,106.7 L40.7,108.9 L42.0,111.1 L43.3,113.2 L44.7,115.3 L46.0,117.3 L47.3,119.3 L48.7,121.2 L50.0,123.0 L51.3,124.8 L52.7,126.5 L54.0,128.1 L55.3,129.7 L56.7,131.2 L58.0,132.7 L59.3,134.1 L60.7,135.5 L62.0,136.8 L63.3,138.0 L64.7,139.2 L66.0,140.3 L67.3,141.3 L68.7,142.3 L70.0,143.2 L71.3,144.1 L72.7,144.9 L74.0,145.7 L75.3,146.4 L76.7,147.0 L78.0,147.6 L79.3,148.1 L80.7,148.5 L82.0,148.9 L83.3,149.2 L84.7,149.5 L86.0,149.7 L87.3,149.9 L88.7,150.0 L90.0,150.0 L91.3,150.0 L92.7,149.9 L94.0,149.7 L95.3,149.5 L96.7,149.2 L98.0,148.9 L99.3,148.5 L100.7,148.1 L102.0,147.6 L103.3,147.0 L104.7,146.4 L106.0,145.7 L107.3,144.9 L108.7,144.1 L110.0,143.2 L111.3,142.3 L112.7,141.3 L114.0,140.3 L115.3,139.2 L116.7,138.0 L118.0,136.8 L119.3,135.5 L120.7,134.1 L122.0,132.7 L123.3,131.2 L124.7,129.7 L126.0,128.1 L127.3,126.5 L128.7,124.8 L130.0,123.0 L131.3,121.2 L132.7,119.3 L134.0,117.3 L135.3,115.3 L136.7,113.2 L138.0,111.1 L139.3,108.9 L140.7,106.7 L142.0,104.4 L143.3,102.0 L144.7,99.6 L146.0,97.1 L147.3,94.5 L148.7,91.9 L150.0,89.2 L151.3,86.5 L152.7,83.7 L154.0,80.9 L155.3,78.0 L156.7,75.0 L158.0,72.0 L159.3,68.9 L160.7,65.7 L162.0,62.5 L163.3,59.2 L164.7,55.9 L166.0,52.5 L167.3,49.1 L168.7,45.6 L170.0,42.0" class="ln"/><path d="M136.7,113.2 L127.3,126.5" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M127.3,126.5 L119.9,134.9" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M119.9,134.9 L113.9,140.4" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M113.9,140.4 L109.1,143.8" class="ln-acc" marker-end="url(#ah-gd1)"/><circle cx="136.7" cy="113.2" r="4" class="ko"/><circle cx="127.3" cy="126.5" r="4" class="acc"/><circle cx="119.9" cy="134.9" r="4" class="acc"/><circle cx="113.9" cy="140.4" r="4" class="acc"/><circle cx="109.1" cy="143.8" r="4" class="acc"/><text x="90.0" y="172" text-anchor="middle" class="small" style="font-weight:bold">α = 0,1 : converge</text><path d="M200,150 L360,150" class="ln" style="stroke-opacity:.4"/><path d="M200.0,42.0 L201.3,45.6 L202.7,49.1 L204.0,52.5 L205.3,55.9 L206.7,59.2 L208.0,62.5 L209.3,65.7 L210.7,68.9 L212.0,72.0 L213.3,75.0 L214.7,78.0 L216.0,80.9 L217.3,83.7 L218.7,86.5 L220.0,89.2 L221.3,91.9 L222.7,94.5 L224.0,97.1 L225.3,99.6 L226.7,102.0 L228.0,104.4 L229.3,106.7 L230.7,108.9 L232.0,111.1 L233.3,113.2 L234.7,115.3 L236.0,117.3 L237.3,119.3 L238.7,121.2 L240.0,123.0 L241.3,124.8 L242.7,126.5 L244.0,128.1 L245.3,129.7 L246.7,131.2 L248.0,132.7 L249.3,134.1 L250.7,135.5 L252.0,136.8 L253.3,138.0 L254.7,139.2 L256.0,140.3 L257.3,141.3 L258.7,142.3 L260.0,143.2 L261.3,144.1 L262.7,144.9 L264.0,145.7 L265.3,146.4 L266.7,147.0 L268.0,147.6 L269.3,148.1 L270.7,148.5 L272.0,148.9 L273.3,149.2 L274.7,149.5 L276.0,149.7 L277.3,149.9 L278.7,150.0 L280.0,150.0 L281.3,150.0 L282.7,149.9 L284.0,149.7 L285.3,149.5 L286.7,149.2 L288.0,148.9 L289.3,148.5 L290.7,148.1 L292.0,147.6 L293.3,147.0 L294.7,146.4 L296.0,145.7 L297.3,144.9 L298.7,144.1 L300.0,143.2 L301.3,142.3 L302.7,141.3 L304.0,140.3 L305.3,139.2 L306.7,138.0 L308.0,136.8 L309.3,135.5 L310.7,134.1 L312.0,132.7 L313.3,131.2 L314.7,129.7 L316.0,128.1 L317.3,126.5 L318.7,124.8 L320.0,123.0 L321.3,121.2 L322.7,119.3 L324.0,117.3 L325.3,115.3 L326.7,113.2 L328.0,111.1 L329.3,108.9 L330.7,106.7 L332.0,104.4 L333.3,102.0 L334.7,99.6 L336.0,97.1 L337.3,94.5 L338.7,91.9 L340.0,89.2 L341.3,86.5 L342.7,83.7 L344.0,80.9 L345.3,78.0 L346.7,75.0 L348.0,72.0 L349.3,68.9 L350.7,65.7 L352.0,62.5 L353.3,59.2 L354.7,55.9 L356.0,52.5 L357.3,49.1 L358.7,45.6 L360.0,42.0" class="ln"/><path d="M326.7,113.2 L284.7,149.6" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M284.7,149.6 L280.5,150.0" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M280.5,150.0 L280.0,150.0" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M280.0,150.0 L280.0,150.0" class="ln-acc" marker-end="url(#ah-gd1)"/><circle cx="326.7" cy="113.2" r="4" class="ko"/><circle cx="284.7" cy="149.6" r="4" class="acc"/><circle cx="280.5" cy="150.0" r="4" class="acc"/><circle cx="280.0" cy="150.0" r="4" class="acc"/><circle cx="280.0" cy="150.0" r="4" class="acc"/><text x="280.0" y="172" text-anchor="middle" class="small" style="font-weight:bold">α = 0,45 : rapide</text><path d="M390,150 L550,150" class="ln" style="stroke-opacity:.4"/><path d="M390.0,42.0 L391.3,45.6 L392.7,49.1 L394.0,52.5 L395.3,55.9 L396.7,59.2 L398.0,62.5 L399.3,65.7 L400.7,68.9 L402.0,72.0 L403.3,75.0 L404.7,78.0 L406.0,80.9 L407.3,83.7 L408.7,86.5 L410.0,89.2 L411.3,91.9 L412.7,94.5 L414.0,97.1 L415.3,99.6 L416.7,102.0 L418.0,104.4 L419.3,106.7 L420.7,108.9 L422.0,111.1 L423.3,113.2 L424.7,115.3 L426.0,117.3 L427.3,119.3 L428.7,121.2 L430.0,123.0 L431.3,124.8 L432.7,126.5 L434.0,128.1 L435.3,129.7 L436.7,131.2 L438.0,132.7 L439.3,134.1 L440.7,135.5 L442.0,136.8 L443.3,138.0 L444.7,139.2 L446.0,140.3 L447.3,141.3 L448.7,142.3 L450.0,143.2 L451.3,144.1 L452.7,144.9 L454.0,145.7 L455.3,146.4 L456.7,147.0 L458.0,147.6 L459.3,148.1 L460.7,148.5 L462.0,148.9 L463.3,149.2 L464.7,149.5 L466.0,149.7 L467.3,149.9 L468.7,150.0 L470.0,150.0 L471.3,150.0 L472.7,149.9 L474.0,149.7 L475.3,149.5 L476.7,149.2 L478.0,148.9 L479.3,148.5 L480.7,148.1 L482.0,147.6 L483.3,147.0 L484.7,146.4 L486.0,145.7 L487.3,144.9 L488.7,144.1 L490.0,143.2 L491.3,142.3 L492.7,141.3 L494.0,140.3 L495.3,139.2 L496.7,138.0 L498.0,136.8 L499.3,135.5 L500.7,134.1 L502.0,132.7 L503.3,131.2 L504.7,129.7 L506.0,128.1 L507.3,126.5 L508.7,124.8 L510.0,123.0 L511.3,121.2 L512.7,119.3 L514.0,117.3 L515.3,115.3 L516.7,113.2 L518.0,111.1 L519.3,108.9 L520.7,106.7 L522.0,104.4 L523.3,102.0 L524.7,99.6 L526.0,97.1 L527.3,94.5 L528.7,91.9 L530.0,89.2 L531.3,86.5 L532.7,83.7 L534.0,80.9 L535.3,78.0 L536.7,75.0 L538.0,72.0 L539.3,68.9 L540.7,65.7 L542.0,62.5 L543.3,59.2 L544.7,55.9 L546.0,52.5 L547.3,49.1 L548.7,45.6 L550.0,42.0" class="ln"/><path d="M516.7,113.2 L414.0,97.1" class="ln-acc" marker-end="url(#ah-gd1)"/><path d="M414.0,97.1 L537.2,73.8" class="ln-acc" marker-end="url(#ah-gd1)"/><circle cx="516.7" cy="113.2" r="4" class="ko"/><circle cx="414.0" cy="97.1" r="4" class="acc"/><circle cx="537.2" cy="73.8" r="4" class="acc"/><text x="470.0" y="172" text-anchor="middle" class="small" style="font-weight:bold">α = 1,1 : diverge</text></svg>
```

> [!ex] $J(w) = (w - 3)^2$, $\alpha = 0{,}25$, $w_0 = 0$
> La dérivée est $J'(w) = 2(w - 3)$.
> - Pas 1 : $w_1 = w_0 - \alpha \times 2(w_0 - 3) = 0 - 0{,}25 \times 2 \times (0 - 3) = 0 + 1{,}5 = 1{,}5$.
> - Pas 2 : $w_2 = 1{,}5 - 0{,}25 \times 2 \times (1{,}5 - 3) = 1{,}5 + 0{,}75 = 2{,}25$.
> - Puis $2{,}625$ et $2{,}8125$.
>
> L’écart au minimum ($3 - w$) vaut 3 ; 1,5 ; 0,75 ; 0,375 ; 0,1875 : il est **divisé par 2** à chaque pas (facteur $1 - 2 \times 0{,}25 = 0{,}5$). Le coût, qui est le carré de l’écart, est donc divisé par 4 : $2{,}25$ ; $0{,}5625$ ; $0{,}1406$ ; $0{,}0352$.
>
> Même méthode avec $J(w) = (w - 5)^2$, $\alpha = 0{,}3$, $w_0 = 0$ : le facteur vaut $1 - 2 \times 0{,}3 = 0{,}4$, donc l’écart passe de 5 à 2, puis 0,8, puis 0,32. On obtient $w = 3$ ; $4{,}2$ ; $4{,}68$, et le coût $J = 4$ ; $0{,}64$ ; $0{,}1024$.

> [!ex] Deux paramètres : $J = w_1^2 + 2w_2^2$
> Les dérivées partielles sont $\partial J/\partial w_1 = 2w_1$ et $\partial J/\partial w_2 = 4w_2$. Avec $\alpha = 0{,}1$, chaque poids est mis à jour séparément :
>
> $$
> w_1 \leftarrow w_1 - 0{,}1 \times 2w_1 = 0{,}8\,w_1 \qquad w_2 \leftarrow w_2 - 0{,}1 \times 4w_2 = 0{,}6\,w_2
> $$
>
> Départ $(3{,}5\,;\,2{,}5)$ : on obtient $(2{,}8\,;\,1{,}5)$, puis $(2{,}24\,;\,0{,}9)$, puis $(1{,}792\,;\,0{,}54)$. Le coût vaut $3{,}5^2 + 2 \times 2{,}5^2 = 24{,}75$, puis $12{,}34$ ; $6{,}6376$ ; $3{,}7945$.
>
> $w_2$ se rapproche de 0 plus vite que $w_1$ (facteur 0,6 contre 0,8), parce que $J$ est plus « pentu » dans la direction de $w_2$ (le coefficient 2 devant $w_2^2$).

| Variante | Un pas de gradient… |
|---|---|
| **batch** | par passage complet sur les données (moyenne sur tous les exemples) |
| **stochastique** (SGD) | par exemple |
| **mini-batch** | par petit groupe (par exemple 32 exemples) : le compromis le plus utilisé |

Une **époque** = un passage sur toutes les données.

## La règle d’apprentissage du perceptron

**L’intuition** : si le neurone a répondu 0 alors qu’il fallait 1, son score était trop bas ; on augmente donc les poids des entrées qui étaient **allumées** ($x_i$ grand), car ce sont elles qui auraient pu pousser le score vers le haut. Les entrées nulles ($x_i = 0$) n’ont joué aucun rôle : leur poids ne bouge pas, ce que la formule fait automatiquement grâce au facteur $x_i$.

Pour chaque exemple : calculer la sortie, puis corriger **proportionnellement à l’erreur de classement**. Si la sortie est juste, rien ne bouge.

$$
w_i \leftarrow w_i + \alpha\,(y - \hat y)\,x_i, \qquad b \leftarrow b + \alpha\,(y - \hat y), \qquad e = y - \hat y \in \{-1, 0, +1\}
$$

| Situation | $e$ | Effet |
|---|---|---|
| $\hat y = y$ | 0 | aucune modification |
| $y = 1$, $\hat y = 0$ (score trop bas) | +1 | les poids des entrées actives augmentent, $z$ monte |
| $y = 0$, $\hat y = 1$ (score trop haut) | −1 | les poids des entrées actives diminuent, $z$ baisse |

**L’algorithme complet**

1. Initialiser les poids et le biais (à zéro ou à de petites valeurs).
2. Pour chaque exemple $(x, y)$ de la base, dans l’ordre :
   1. calculer le score $z = w \cdot x + b$, puis la sortie $\hat y$ (1 si $z \ge 0$, sinon 0) ;
   2. calculer l’erreur $e = y - \hat y$ ;
   3. si $e \ne 0$, mettre à jour **tous** les poids et le biais avec la formule ci-dessus.
3. Un passage complet sur la base s’appelle une **époque**. On recommence des époques jusqu’à en faire une **sans aucune erreur** : tous les exemples sont alors bien classés.

> [!ex] Un pas (cours et TD)
> $\alpha = 0{,}1$, $w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$, exemple $(2, 1)$, $y = 0$.
> 1. $z = 0{,}6 - 0{,}2 + 0{,}1 = 0{,}5 \ge 0$, $\hat y = 1$ ;
> 2. $e = -1$ ;
> 3. $w_1 = 0{,}3 - 0{,}1 \times 2 = 0{,}1$, $w_2 = -0{,}2 - 0{,}1 = -0{,}3$, $b = 0$ ;
> 4. vérification : $z = 0{,}2 - 0{,}3 = -0{,}1 < 0$, bien classé.
>
> **Contrôle rapide.** Après une correction, le score de **ce même exemple** change de $\Delta z = \alpha\,e\,(x_1^2 + x_2^2 + 1)$ : chaque poids a bougé de $\alpha e x_i$, ce qui change le score de $\alpha e x_i \times x_i$, et le biais ajoute $\alpha e$. Ici $\Delta z = -0{,}1 \times (4 + 1 + 1) = -0{,}6$, et en effet $0{,}5 - 0{,}6 = -0{,}1$. Le score bouge toujours dans le bon sens.

> [!enonce] TD 1, exercice 2 — Mise à jour des poids
> Un neurone a 2 entrées $x_1 = -1$, $x_2 = 0{,}5$, de poids $w_1 = 0{,}2$, $w_2 = -0{,}3$, biais $b = 0$, activation seuil. La sortie attendue est $y = 1$, le taux d’apprentissage $\eta = 0{,}1$.
>
> 1. Calculer la sortie actuelle $\hat y$.
> 2. Calculer l’erreur $y - \hat y$.
> 3. Mettre à jour les poids selon la règle du perceptron $w_i \leftarrow w_i + \eta \cdot \text{erreur} \cdot x_i$.

> [!ex] TD 1, exercice 2
> 1. **Sortie actuelle** : $z = 0{,}2 \times (-1) + (-0{,}3) \times 0{,}5 + 0 = -0{,}2 - 0{,}15 = -0{,}35$. Comme $z < 0$, $\hat y = 0$.
> 2. **Erreur** : $e = y - \hat y = 1 - 0 = 1$ (le neurone a répondu « non » au lieu de « oui »).
> 3. **Mise à jour** :
>    - $w_1 \leftarrow 0{,}2 + 0{,}1 \times 1 \times (-1) = 0{,}1$ ;
>    - $w_2 \leftarrow -0{,}3 + 0{,}1 \times 1 \times 0{,}5 = -0{,}25$ ;
>    - $b \leftarrow 0 + 0{,}1 \times 1 = 0{,}1$.
>
> **Vérification** : nouveau score $0{,}1 \times (-1) + (-0{,}25) \times 0{,}5 + 0{,}1 = -0{,}125$. Il a augmenté (de $-0{,}35$ à $-0{,}125$), mais reste négatif : l’exemple est **toujours mal classé**. Une seule correction ne suffit pas toujours ; il faudra repasser sur cet exemple à l’époque suivante.

> [!ex] Apprendre la porte ET ($w = 0$, $b = 0$, $\alpha = 1$)
> Exemples dans l’ordre (0,0), (0,1), (1,0), (1,1). Corrections seulement sur les erreurs :
>
> | Époque | Exemple mal classé | $z$ | $e$ | $w$ après | $b$ après |
> |---|---|---|---|---|---|
> | 1 | (0, 0) | 0 | −1 | (0, 0) | −1 |
> | 1 | (1, 1) | −1 | +1 | (1, 1) | 0 |
> | 2 | (0, 0) | 0 | −1 | (1, 1) | −1 |
> | 2 | (0, 1) | 0 | −1 | (1, 0) | −2 |
> | 2 | (1, 1) | −1 | +1 | (2, 1) | −1 |
> | 3 | (0, 1) | 0 | −1 | (2, 0) | −2 |
> | 3 | (1, 0) | 0 | −1 | (1, 0) | −3 |
> | 3 | (1, 1) | −2 | +1 | (2, 1) | −2 |
> | 4 | (1, 0) | 0 | −1 | (1, 1) | −3 |
> | 4 | (1, 1) | −1 | +1 | (2, 2) | −2 |
> | 5 | (0, 1) | 0 | −1 | (2, 1) | −3 |
>
> **Bilan.** Nombre d’erreurs par époque : 2, 3, 3, 2, 1, puis 0 à l’époque 6 : l’apprentissage s’arrête. Résultat : $w = (2, 1)$, $b = -3$. Vérifions $(1,1)$ : $z = 2 + 1 - 3 = 0$, donc sortie 1 (Heaviside renvoie 1 pour $z = 0$) ; les trois autres points donnent un score négatif.
>
> **Remarque sur $\alpha$.** En partant de $w = 0$, $b = 0$, toutes les corrections sont des multiples de $\alpha$ : changer $\alpha$ multiplie tous les poids par la même constante, sans changer aucun signe. On obtient donc **la même suite d’erreurs** quel que soit $\alpha > 0$. Par exemple, la porte OU avec $\alpha = 0{,}5$ aboutit à $w = (0{,}5\,;\,0{,}5)$, $b = -0{,}5$ (erreurs 2, 2, 1, 0).

> [!ex] Exercice du cours
> $\alpha = 0{,}2$, $w = (0{,}5\,;\,-0{,}5)$, $b = 0$. Exemples : $(1,1)$ avec $y = 0$, puis $(2,0)$ avec $y = 1$.
> - **Premier exemple** : $z = 0{,}5 - 0{,}5 + 0 = 0$, donc $\hat y = 1$ alors qu’il fallait 0 : $e = -1$. Corrections : $w_1 = 0{,}5 - 0{,}2 \times 1 = 0{,}3$, $w_2 = -0{,}5 - 0{,}2 \times 1 = -0{,}7$, $b = 0 - 0{,}2 = -0{,}2$.
> - **Second exemple** : $z = 0{,}3 \times 2 + (-0{,}7) \times 0 - 0{,}2 = 0{,}4 \ge 0$, donc $\hat y = 1 = y$ : juste, rien ne bouge.
> - **Époque 2** : on repasse les deux exemples ; $(1,1)$ donne $z = 0{,}3 - 0{,}7 - 0{,}2 = -0{,}6$, donc 0, juste. Aucune erreur : l’apprentissage est terminé. Cette époque ne change rien, elle sert à **constater** que tout est bien classé.

**Convergence** : si les données sont **linéairement séparables**, la règle s’arrête après un nombre fini de corrections (**théorème de Novikoff**) ; sinon (XOR), elle ne converge jamais, les poids tournent en boucle.

**Lien avec la descente de gradient (pour aller plus loin).** La règle du perceptron est en fait une descente de gradient, mais sur une perte particulière. On recode la classe en $t = 2y - 1$ (soit $-1$ ou $+1$) et on pose $L = \max(0, -t z)$ : la perte vaut 0 quand le signe du score est le bon, et elle est positive sinon. Pour un exemple mal classé, sa dérivée vaut $\partial L/\partial w_i = -t x_i$ ; faire un pas de gradient donne $w_i \leftarrow w_i + \alpha\,t\,x_i$, et dans ce cas $t = y - \hat y$ : on retrouve exactement la règle.

> [!exam] À retenir
> - Quadratique $\tfrac12(\hat y - y)^2$ ; entropie croisée $-\ln \hat y$ si $y = 1$, $-\ln(1 - \hat y)$ si $y = 0$.
> - $w \leftarrow w - \alpha\,\partial J/\partial w$ ; pour $J = w^2$, convergence ssi $0 < \alpha < 1$.
> - Règle du perceptron : $w_i \leftarrow w_i + \alpha(y - \hat y)x_i$, $b \leftarrow b + \alpha(y - \hat y)$ ; toutes les corrections d’un pas utilisent le **même** $z$.
> - Novikoff : convergence en un nombre fini d’étapes si séparable.
