Feature: Formulario de nuevo paquete
  Scenario: Se muestran los datos del destinatario y del paquete
    Given que ingreso al panel académico
    When abro la sección "Nuevo Paquete"
    Then veo el formulario para crear paquetes
