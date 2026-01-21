package br.com.gearsUp.api.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.gearsUp.api.dto.EmailRequestDTO;
import br.com.gearsUp.api.service.SendEmailService;

@RestController
@RequestMapping("/api/email")
public class EmailController {

    @Autowired
    private SendEmailService emailService;

    @PostMapping("/enviar")
    public ResponseEntity<String> enviarEmail(@RequestBody EmailRequestDTO request) {
        emailService.sendEmail(request.getTo(), request.getSubject(), request.getBody());
        return ResponseEntity.ok("E-mail enviado com sucesso.");
    }
}
