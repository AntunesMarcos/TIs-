package br.com.gearsUp.api.controller;

import br.com.gearsUp.api.dto.UsuarioDTO;
import br.com.gearsUp.api.model.Cliente;
import br.com.gearsUp.api.model.Funcionario;
import br.com.gearsUp.api.model.Usuario;
import br.com.gearsUp.api.repository.ClienteRepository;
import br.com.gearsUp.api.repository.FuncionarioRepository;
import br.com.gearsUp.api.service.SendEmailService;
import br.com.gearsUp.api.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "*")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private FuncionarioRepository funcionarioRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private SendEmailService sendEmailService;

    @PostMapping("/registrar-cliente")
    public ResponseEntity<?> registrarCliente(@RequestBody Cliente cliente) {
        try {
            Usuario usuarioSalvo = usuarioService.registrarUsuario(cliente);

            // Enviar email de boas-vindas
            try {
                sendEmailService.enviarEmailBoasVindas(usuarioSalvo.getEmail(), usuarioSalvo.getNome());
            } catch (Exception emailException) {
                System.err.println("Erro ao enviar email de boas-vindas: " + emailException.getMessage());
                // Não falha o cadastro se o email não for enviado
            }

            return ResponseEntity.ok("Cliente registrado com sucesso!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao registrar cliente: " + e.getMessage());
        }
    }

    @PostMapping("/registrar-funcionario")
    public ResponseEntity<?> registrarFuncionario(@RequestBody Funcionario funcionario) {
        try {
            Usuario usuarioSalvo = usuarioService.registrarUsuario(funcionario);

            // Enviar email de boas-vindas
            try {
                sendEmailService.enviarEmailBoasVindas(usuarioSalvo.getEmail(), usuarioSalvo.getNome());
            } catch (Exception emailException) {
                System.err.println("Erro ao enviar email de boas-vindas: " + emailException.getMessage());
                // Não falha o cadastro se o email não for enviado
            }

            return ResponseEntity.ok("Funcionário registrado com sucesso!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao registrar funcionário: " + e.getMessage());
        }
    }

    @PostMapping("/login-cliente")
    public ResponseEntity<?> loginCliente(@RequestBody Cliente loginRequest) {
        Optional<Usuario> usuarioOptional = usuarioService.buscarPorEmail(loginRequest.getEmail());

        if (usuarioOptional.isEmpty()) {
            return ResponseEntity.status(401).body("E-mail não encontrado.");
        }

        Usuario usuario = usuarioOptional.get();

        if (!(usuario instanceof Cliente)) {
            return ResponseEntity.status(403).body("Este e-mail não pertence a um cliente.");
        }

        if (!loginRequest.getSenha().equals(usuario.getSenha())) {
            return ResponseEntity.status(401).body("Senha incorreta.");
        }

        return ResponseEntity.ok(new UsuarioDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getCelular(),
                "CLIENTE"
        ));
    }

    @PostMapping("/login-funcionario")
    public ResponseEntity<?> loginFuncionario(@RequestBody Funcionario loginRequest) {
        Optional<Funcionario> funcionarioOptional = funcionarioRepository.findByEmail(loginRequest.getEmail());

        if (funcionarioOptional.isEmpty()) {
            return ResponseEntity.status(401).body("E-mail não encontrado.");
        }

        Funcionario funcionario = funcionarioOptional.get();

        if (!loginRequest.getSenha().equals(funcionario.getSenha())) {
            return ResponseEntity.status(401).body("Senha incorreta.");
        }

        return ResponseEntity.ok(new UsuarioDTO(
                funcionario.getId(),
                funcionario.getNome(),
                funcionario.getEmail(),
                funcionario.getCelular(),
                "FUNCIONARIO"
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        Optional<Usuario> usuarioOptional = usuarioService.buscarPorId(id);

        if (usuarioOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Usuario usuario = usuarioOptional.get();

        // Determina o tipo com instanceof
        String tipo = (usuario instanceof Cliente) ? "CLIENTE" : "FUNCIONARIO";

        return ResponseEntity.ok(new UsuarioDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getCelular(),
                tipo
        ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cliente> atualizarCliente(@PathVariable Long id, @RequestBody Cliente clienteAtualizado) {
        Optional<Cliente> optionalCliente = clienteRepository.findById(id);

        if (optionalCliente.isPresent()) {
            Cliente cliente = optionalCliente.get();
            cliente.setNome(clienteAtualizado.getNome());
            cliente.setEmail(clienteAtualizado.getEmail());
            cliente.setCelular(clienteAtualizado.getCelular());

            clienteRepository.save(cliente);
            return ResponseEntity.ok(cliente);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/foto")
    public ResponseEntity<?> salvarFoto(@PathVariable Long id, @RequestParam("foto") MultipartFile foto) {
        try {
            usuarioService.salvarFoto(id, foto);
            return ResponseEntity.ok("Foto salva com sucesso.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Erro ao salvar foto: " + e.getMessage());
        }
    }

    @GetMapping("/{id}/foto")
    public ResponseEntity<byte[]> obterFoto(@PathVariable Long id) {
        Optional<Usuario> usuarioOptional = usuarioService.buscarPorId(id);

        if (usuarioOptional.isEmpty() || usuarioOptional.get().getFoto() == null) {
            return ResponseEntity.notFound().build();
        }

        byte[] imagem = usuarioOptional.get().getFoto();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_JPEG);
        return new ResponseEntity<>(imagem, headers, HttpStatus.OK);
    }
}