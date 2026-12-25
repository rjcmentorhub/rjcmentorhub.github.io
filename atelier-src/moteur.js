// Regroupe l'éditeur Word (SuperDoc) et Yjs en un seul fichier : ../moteur-word.js. Construction : voir README.md.
import { SuperDoc } from 'superdoc';
import * as Y from 'yjs';
import * as A from 'y-protocols/awareness';
window.RJMoteur = { SuperDoc, Y, A };
