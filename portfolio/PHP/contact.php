<?php
/**
 * Traitement du formulaire de contact du portfolio.
 * Reçoit les données de html/index.html et envoie un e-mail.
 */

declare(strict_types=1);

require __DIR__ . '/config.php';

/** Redirige vers la page d'accueil avec un statut d'envoi. */
function retour(string $statut): void
{
    header('Location: ' . CONTACT_PAGE_RETOUR . '?envoi=' . urlencode($statut) . '#contact', true, 303);
    exit;
}

// Seules les requêtes POST sont acceptées
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    retour('invalide');
}

// Champ piège : rempli uniquement par les robots
if (!empty($_POST['site'])) {
    retour('ok');
}

// Nettoyage des champs
$nom        = trim(strip_tags($_POST['nom'] ?? ''));
$email      = trim($_POST['email'] ?? '');
$entreprise = trim(strip_tags($_POST['entreprise'] ?? ''));
$message    = trim(strip_tags($_POST['message'] ?? ''));

// Retire les retours à la ligne des champs utilisés dans les en-têtes (anti-injection)
$nom        = str_replace(["\r", "\n"], ' ', $nom);
$entreprise = str_replace(["\r", "\n"], ' ', $entreprise);

// Validation
if (
    mb_strlen($nom) < 2 || mb_strlen($nom) > 100 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150 ||
    mb_strlen($message) < 10 || mb_strlen($message) > 3000 ||
    mb_strlen($entreprise) > 150
) {
    retour('invalide');
}

// Construction du mail
$sujet = 'Portfolio : nouveau message de ' . $nom;

$corps  = "Nouveau message depuis le portfolio\n";
$corps .= "-----------------------------------\n\n";
$corps .= "Nom : {$nom}\n";
$corps .= "E-mail : {$email}\n";
$corps .= 'Entreprise : ' . ($entreprise !== '' ? $entreprise : 'non précisée') . "\n\n";
$corps .= "Message :\n{$message}\n";

$entetes = [
    'From'         => 'Portfolio <' . CONTACT_EXPEDITEUR . '>',
    'Reply-To'     => $email,
    'Content-Type' => 'text/plain; charset=UTF-8',
    'X-Mailer'     => 'PHP/' . PHP_VERSION,
];

$envoye = mail(
    CONTACT_DESTINATAIRE,
    '=?UTF-8?B?' . base64_encode($sujet) . '?=',
    $corps,
    $entetes
);

retour($envoye ? 'ok' : 'erreur');
