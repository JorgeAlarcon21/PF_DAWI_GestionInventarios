package com.cibertec.gestioninventarios.config;

import com.cibertec.gestioninventarios.security.CustomUserDetailsService;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;

import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;

import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfException;

import java.io.IOException;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    // 1. Administrador de autenticación
    @Bean
    public AuthenticationManager authenticationManager(
            CustomUserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return new ProviderManager(provider);
    }

    // 2. Persistencia del contexto de seguridad
    @Bean
    public SecurityContextRepository securityContextRepository() {

        return new HttpSessionSecurityContextRepository();
    }

    // 3. Repositorio de tokens CSRF
    @Bean
    public CsrfTokenRepository csrfTokenRepository() {

        return new HttpSessionCsrfTokenRepository();
    }

    // 4. Estrategias de protección durante el login
    @Bean
    public SessionAuthenticationStrategy sessionAuthenticationStrategy(
            CsrfTokenRepository csrfTokenRepository) {

        return new CompositeSessionAuthenticationStrategy(
                List.of(
                        new ChangeSessionIdAuthenticationStrategy(),
                        new CsrfAuthenticationStrategy(
                                csrfTokenRepository
                        )
                )
        );
    }

    // 5. Cadena de filtros de seguridad
    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            SecurityContextRepository securityContextRepository,
            CsrfTokenRepository csrfTokenRepository)
            throws Exception {

        http
                .cors(Customizer.withDefaults())

                .csrf(csrf -> csrf
                        .csrfTokenRepository(csrfTokenRepository)
                )

                .securityContext(context -> context
                        .securityContextRepository(securityContextRepository)
                        .requireExplicitSave(true)
                )

                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                )

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/usuarios/csrf"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/usuarios/registrar",
                                "/api/usuarios/login"
                        ).permitAll()

                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()

                        .requestMatchers(HttpMethod.GET,
                                "/api/usuarios/me",
                                "/api/categorias/**", "/api/materiales/**",
                                "/api/movimientos"
                        ).hasAnyRole("ADMIN", "USER")

                        .requestMatchers(HttpMethod.POST, "/api/movimientos")
                        .hasAnyRole("ADMIN", "USER")

                        .requestMatchers(HttpMethod.POST, "/api/categorias", "/api/materiales")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/categorias/*", "/api/materiales/*")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/categorias/*", "/api/materiales/*")
                        .hasRole("ADMIN")

                        .anyRequest().denyAll()
                )

                .exceptionHandling(exception -> exception

                        .authenticationEntryPoint((request, response, ex) ->
                                responderSinSesion(response))

                        .accessDeniedHandler((request, response, ex) -> {

                            // CSRF se comprueba antes que la autorización de las rutas.
                            if (ex instanceof CsrfException && !securityContextRepository.containsContext(request)) {
                                responderSinSesion(response);
                                return;
                            }

                            response.setStatus(403);
                            response.setContentType(
                                    "application/json;charset=UTF-8"
                            );

                            response.getWriter().write(
                                    ex instanceof CsrfException
                                            ? "{\"mensaje\":\"Actualiza la página e inténtalo de nuevo. El token CSRF no es válido.\"}"
                                            : "{\"mensaje\":\"No tienes permiso para realizar esta acción.\"}"
                            );
                        })
                )

                .logout(logout -> logout

                        .logoutUrl("/api/usuarios/logout")
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                        .deleteCookies("JSESSIONID")

                        .logoutSuccessHandler((request, response, auth) -> {

                            response.setStatus(200);
                            response.setContentType(
                                    "application/json;charset=UTF-8"
                            );

                            response.getWriter().write(
                                    "{\"mensaje\":\"Sesión cerrada correctamente\"}"
                            );
                        })
                );

        return http.build();
    }

    private void responderSinSesion(HttpServletResponse response) throws IOException {
        response.setStatus(401);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"mensaje\":\"Debe iniciar sesión\"}");
    }
}
