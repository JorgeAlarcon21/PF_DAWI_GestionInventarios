package com.cibertec.gestioninventarios;

import com.cibertec.gestioninventarios.model.*;
import com.cibertec.gestioninventarios.repository.*;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource("classpath:inventario-test.properties")
@Transactional
class RolesTests {

    @Autowired MockMvc mvc;
    @Autowired UsuarioRepository usuarios;
    @Autowired CategoriaRepository categorias;
    @Autowired MaterialRepository materiales;
    @Autowired PasswordEncoder encoder;

    private final MockHttpSession sesion = new MockHttpSession();
    private static final String CREDENCIALES = """
            {"username":"prueba","password":"claveDePrueba"}
            """;

    // Usar el token de la sesión real incluso al probar operaciones denegadas.
    private ResultActions enviar(MockHttpServletRequestBuilder solicitud, String json) throws Exception {
        String respuesta = mvc.perform(get("/api/usuarios/csrf").session(sesion))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(respuesta, "$.token");
        return mvc.perform(solicitud.session(sesion).header("X-CSRF-TOKEN", token)
                .contentType(APPLICATION_JSON).content(json));
    }

    private void iniciarSesion(RolUsuario rol) throws Exception {
        usuarios.saveAndFlush(new Usuario(null, "prueba", encoder.encode("claveDePrueba"), rol));
        enviar(post("/api/usuarios/login"), CREDENCIALES)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value(rol.name()))
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(get("/api/usuarios/me").session(sesion))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value(rol.name()));
    }

    @ParameterizedTest
    @ValueSource(booleans = {false, true})
    void registroSiempreCreaUser(boolean manipulado) throws Exception {
        String datos = manipulado ? """
                {"username":"prueba","password":"claveDePrueba","rol":"ADMIN","id":1}
                """ : CREDENCIALES;
        enviar(post("/api/usuarios/registrar"), datos).andExpect(status().isCreated());
        Usuario usuario = usuarios.findByUsername("prueba").orElseThrow();
        assertThat(usuario.getRol()).isEqualTo(RolUsuario.USER);
        assertThat(encoder.matches("claveDePrueba", usuario.getPassword())).isTrue();

        enviar(post("/api/usuarios/login"), datos).andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("USER"));
        enviar(put("/api/usuarios/me"), datos).andExpect(status().isForbidden());
        enviar(patch("/api/usuarios/{id}", usuario.getId()), datos).andExpect(status().isForbidden());
        enviar(post("/api/categorias"), "{}").andExpect(status().isForbidden());
        mvc.perform(get("/api/usuarios/me").session(sesion))
                .andExpect(jsonPath("$.rol").value("USER"));
    }

    @Test
    void sinSesionRetorna401() throws Exception {
        mvc.perform(get("/api/usuarios/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/materiales")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/categorias")).andExpect(status().isUnauthorized());
        enviar(post("/api/movimientos"), "{}").andExpect(status().isUnauthorized());
        enviar(post("/api/usuarios/login"), CREDENCIALES).andExpect(status().isUnauthorized());
    }

    @Test
    void adminGestionaAmbosCatalogos() throws Exception {
        iniciarSesion(RolUsuario.ADMIN);
        String categoria = """
                {"nombre":"Oficina"}
                """;
        String respuesta = enviar(post("/api/categorias"), categoria)
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int categoriaId = JsonPath.read(respuesta, "$.id");
        enviar(put("/api/categorias/{id}", categoriaId), "{\"nombre\":\"Papel\"}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.nombre").value("Papel"));

        String material = """
                {"nombre":"Cuaderno","categoriaId":%d,"stock":100}
                """.formatted(categoriaId);
        respuesta = enviar(post("/api/materiales"), material)
                .andExpect(status().isCreated()).andExpect(jsonPath("$.stock").value(0))
                .andReturn().getResponse().getContentAsString();
        int materialId = JsonPath.read(respuesta, "$.id");
        enviar(put("/api/materiales/{id}", materialId), material.replace("Cuaderno", "Bloc"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.nombre").value("Bloc"));
        enviar(delete("/api/materiales/{id}", materialId), "").andExpect(status().isNoContent());
        enviar(delete("/api/categorias/{id}", categoriaId), "").andExpect(status().isNoContent());
        assertThat(materiales.existsById(materialId)).isFalse();
        assertThat(categorias.existsById(categoriaId)).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/categorias", "/api/materiales"})
    void userNoPuedeModificarCatalogos(String ruta) throws Exception {
        iniciarSesion(RolUsuario.USER);
        enviar(post(ruta), "{}").andExpect(status().isForbidden());
        enviar(put(ruta + "/1"), "{}").andExpect(status().isForbidden());
        enviar(delete(ruta + "/1"), "").andExpect(status().isForbidden());
    }

    @ParameterizedTest
    @EnumSource(RolUsuario.class)
    void consultarCatalogosYRegistrarMovimientosSinAlterarHistorial(RolUsuario rol) throws Exception {
        iniciarSesion(rol);
        Categoria categoria = new Categoria();
        categoria.setNombre("Oficina");
        categorias.save(categoria);
        Material material = new Material();
        material.setCategoria(categoria);
        material.setNombre("Cuaderno");
        materiales.save(material);

        mvc.perform(get("/api/categorias").session(sesion)).andExpect(status().isOk());
        mvc.perform(get("/api/categorias/{id}", categoria.getId()).session(sesion))
                .andExpect(status().isOk());
        mvc.perform(get("/api/materiales").session(sesion)).andExpect(status().isOk());

        String entrada = """
                {"materialId":%d,"tipo":"ENTRADA","cantidad":3}
                """.formatted(material.getId());
        String salida = """
                {"materialId":%d,"tipo":"SALIDA","cantidad":2}
                """.formatted(material.getId());
        enviar(post("/api/movimientos"), entrada).andExpect(status().isCreated())
                .andExpect(jsonPath("$.stockActual").value(3));
        enviar(post("/api/movimientos"), salida).andExpect(status().isCreated())
                .andExpect(jsonPath("$.stockActual").value(1));
        enviar(post("/api/movimientos"), salida).andExpect(status().isConflict());
        mvc.perform(get("/api/materiales/{id}", material.getId()).session(sesion))
                .andExpect(status().isOk()).andExpect(jsonPath("$.stock").value(1));
        String historial = mvc.perform(get("/api/movimientos").session(sesion))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].username").value("prueba"))
                .andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(historial, "$[0].id");
        enviar(put("/api/movimientos/{id}", id), entrada).andExpect(status().isForbidden());
        enviar(patch("/api/movimientos/{id}", id), entrada).andExpect(status().isForbidden());
        enviar(delete("/api/movimientos/{id}", id), "").andExpect(status().isForbidden());
    }

    @Test
    void csrfEsObligatorioInclusoParaAdminYLogoutCierraLaSesion() throws Exception {
        iniciarSesion(RolUsuario.ADMIN);
        mvc.perform(post("/api/categorias").session(sesion)
                        .contentType(APPLICATION_JSON).content("{\"nombre\":\"Oficina\"}"))
                .andExpect(status().isForbidden());
        enviar(post("/api/usuarios/logout"), "{}").andExpect(status().isOk());
        assertThat(sesion.isInvalid()).isTrue();
    }
}
