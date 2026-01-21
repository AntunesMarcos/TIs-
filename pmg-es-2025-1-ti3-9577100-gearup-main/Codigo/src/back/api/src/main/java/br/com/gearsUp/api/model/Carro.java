package br.com.gearsUp.api.model;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "carros")
@Setter
@Getter
public class Carro {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @NotBlank(message = "Placa é obrigatoria")
    @Column(unique = true)
    private String placa;
    
    @NotBlank(message = "Modelo é obrigatoria")
    private String name;
    
    @Column
    private String cor;

    private int anoFabricacao;
    
    private int anoModelo;

    @ManyToOne
    @JoinColumn(name="idUsuario")
    private Cliente cliente;

    @Lob  // A anotação @Lob indica que o campo será utilizado para armazenar dados grandes, como um array de bytes
    private byte[] foto;
}   