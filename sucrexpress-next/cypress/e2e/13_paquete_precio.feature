Feature: Cálculo automático del precio
  Scenario: Se suma el recargo por seis kilogramos
    Given que ingreso al panel académico
    When abro la sección "Nuevo Paquete"
    And ingreso un peso de seis kilogramos
    Then el precio calculado es 32 bolivianos
