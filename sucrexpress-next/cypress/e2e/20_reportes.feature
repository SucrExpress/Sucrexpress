Feature: Panel de reportes
  Scenario: Se muestran estadísticas de paquetes e incidencias
    Given que ingreso al panel académico
    When abro la sección "Reportes"
    Then veo los reportes de paquetes e incidencias
