Feature: Panel de logística
  Scenario: Se muestran controles para preparar una ruta
    Given que ingreso al panel académico
    When abro la sección "Logística"
    Then veo el panel de logística y el control de ruta
