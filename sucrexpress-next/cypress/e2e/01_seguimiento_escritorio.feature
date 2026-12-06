Feature: Seguimiento público en escritorio
  Scenario: El formulario cabe en una pantalla de escritorio
    Given que abro seguimiento a 1440 por 900 píxeles
    Then veo el formulario de seguimiento sin desplazamiento lateral
