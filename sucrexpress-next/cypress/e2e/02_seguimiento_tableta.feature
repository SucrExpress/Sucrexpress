Feature: Seguimiento público en tableta
  Scenario: El formulario cabe en una pantalla de tableta
    Given que abro seguimiento a 768 por 1024 píxeles
    Then veo el formulario de seguimiento sin desplazamiento lateral
