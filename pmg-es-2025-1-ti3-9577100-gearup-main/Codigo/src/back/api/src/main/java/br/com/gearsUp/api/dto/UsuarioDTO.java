package br.com.gearsUp.api.dto;

public class UsuarioDTO {
    private Long id;
    private String nome;
    private String email;
    private String celular;
    private String tipo;


    public UsuarioDTO(Long id, String nome, String email, String celular, String tipo) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.celular = celular;
        this.tipo = tipo;


    }

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public String getCelular() { return celular; }
    public String getTipo() { return tipo; }

}
