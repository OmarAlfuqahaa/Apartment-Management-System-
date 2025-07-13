import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OwnerService } from '../../Services/owner.service';
import { AuthService } from '../../Services/auth.service';
import { ProfileTopbarComponent } from '../TopBar/profile-topbar/profile-topbar.component';

interface Owner {
  id: number;
  full_name?: string;
  name?: string;
  email: string;
  phone_number: string;
  avatar?: string;
}

@Component({
  selector: 'app-owner-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ProfileTopbarComponent],
  templateUrl: './owner-profile.component.html',
  styleUrls: ['./owner-profile.component.scss']
})
export class OwnerProfileComponent implements OnInit {
  // Signals for profile data
  name = signal<string>('Loading...');
  email = signal<string>('N/A');
  phone = signal<string>('N/A');
  avatar = signal<string>('icons/profile.png');
  job = signal<string>('Owner');
  ownerId = signal<number | null>(null);

  // Form values
  nameValue: string = '';
  emailValue: string = '';
  phoneValue: string = '';

  // Editing states
  editing = {
    name: false,
    email: false,
    phone: false
  };

  // Original values for cancel operation
  originalValues = {
    name: '',
    email: '',
    phone: ''
  };

  // Password change fields
  isPasswordEditing = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordError = '';
  passwordSuccess = '';

  constructor(
    private ownerService: OwnerService,
    private authService: AuthService,
    public router: Router
  ) {
    console.log('[OwnerProfile] Constructor initialized');
    console.log('[OwnerProfile] Services injected:', {
      ownerService: !!ownerService,
      authService: !!authService,
      router: !!router
    });
  }

  ngOnInit(): void {
    console.groupCollapsed('[OwnerProfile] ngOnInit');
    console.log('Initializing component...');
    
    const userString = localStorage.getItem('currentUser');
    console.log('[OwnerProfile] Raw localStorage currentUser:', userString);

    if (userString) {
      try {
        const user: Owner = JSON.parse(userString);
        console.log('[OwnerProfile] Successfully parsed user object:', user);

        // Set name
        const displayName = user.full_name || user.name || 'Owner';
        console.log('[OwnerProfile] Setting name to:', displayName);
        this.name.set(displayName);
        this.nameValue = displayName;

        // Set email
        const displayEmail = user.email || 'N/A';
        console.log('[OwnerProfile] Setting email to:', displayEmail);
        this.email.set(displayEmail);
        this.emailValue = displayEmail;

        // Set phone
        const displayPhone = user.phone_number || 'N/A';
        console.log('[OwnerProfile] Setting phone to:', displayPhone);
        this.phone.set(displayPhone);
        this.phoneValue = displayPhone;

        // Set avatar if exists
        if (user.avatar) {
          console.log('[OwnerProfile] Setting avatar to:', user.avatar);
          this.avatar.set(user.avatar);
        }

        // Set owner ID
        console.log('[OwnerProfile] Setting ownerId to:', user.id);
        this.ownerId.set(user.id);

        console.log('[OwnerProfile] Initial values set:');
        console.table({
          name: this.name(),
          email: this.email(),
          phone: this.phone(),
          avatar: this.avatar(),
          ownerId: this.ownerId()
        });

        console.log('[OwnerProfile] Form values initialized:');
        console.table({
          nameValue: this.nameValue,
          emailValue: this.emailValue,
          phoneValue: this.phoneValue
        });
      } catch (e) {
        console.error('[OwnerProfile] Failed to parse user from localStorage', e);
      }
    } else {
      console.warn('[OwnerProfile] No currentUser found in localStorage');
      this.name.set('Guest');
    }

    console.groupEnd();
  }

  togglePasswordEdit(): void {
    console.log('[OwnerProfile] Toggling password edit mode. Current state:', this.isPasswordEditing);
    this.isPasswordEditing = !this.isPasswordEditing;
    this.passwordError = '';
    this.passwordSuccess = '';
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    console.log('[OwnerProfile] New password edit state:', this.isPasswordEditing);
  }

  updatePassword(): void {
    console.groupCollapsed('[OwnerProfile] updatePassword');
    console.log('Current password values:', {
      current: this.currentPassword,
      new: this.newPassword,
      confirm: this.confirmPassword
    });

    this.passwordError = '';
    this.passwordSuccess = '';

    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.passwordError = 'Please fill in all fields.';
      console.warn('[OwnerProfile] Password update failed - missing fields');
      console.groupEnd();
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = 'New passwords do not match.';
      console.warn('[OwnerProfile] Password update failed - passwords mismatch');
      console.groupEnd();
      return;
    }

    console.log('[OwnerProfile] Attempting password update...');
    this.ownerService.updateOwnerPassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: () => {
        console.log('[OwnerProfile] Password updated successfully');
        this.passwordSuccess = 'Password updated successfully.';
        this.togglePasswordEdit();
        console.groupEnd();
      },
      error: (err) => {
        console.error('[OwnerProfile] Password update failed:', err);
        this.passwordError = 'Failed to update password. Please check current password.';
        console.groupEnd();
      }
    });
  }

  startEditing(field: 'name' | 'email' | 'phone'): void {
    console.log(`[OwnerProfile] Starting edit for ${field}`);
    console.log(`Current ${field} value:`, this[`${field}Value`]);
    
    this.editing[field] = true;
    this.originalValues[field] = this[`${field}Value`];
    
    console.log(`Editing state for ${field}:`, this.editing[field]);
    console.log(`Original value saved:`, this.originalValues[field]);
  }

  cancelEditing(field: 'name' | 'email' | 'phone'): void {
    console.log(`[OwnerProfile] Canceling edit for ${field}`);
    console.log(`Reverting to original value:`, this.originalValues[field]);
    
    this.editing[field] = false;
    this[`${field}Value`] = this.originalValues[field];
    
    console.log(`Editing state for ${field}:`, this.editing[field]);
    console.log(`Current ${field} value after cancel:`, this[`${field}Value`]);
  }

  saveProfileField(field: 'name' | 'email' | 'phone'): void {
    console.groupCollapsed(`[OwnerProfile] saveProfileField for ${field}`);
    const id = this.ownerId();
    console.log('Current ownerId:', id);

    if (!id) {
      console.error('[OwnerProfile] No owner ID available');
      console.groupEnd();
      return;
    }

    const payload: any = {};
    let isValid = true;

    if (field === 'name') {
      console.log('Validating name:', this.nameValue);
      if (this.nameValue.trim().length < 2) {
        alert('Full name must be at least 2 characters');
        isValid = false;
        console.warn('[OwnerProfile] Name validation failed');
      } else {
        payload.full_name = this.nameValue.trim();
      }
    } else if (field === 'email') {
      console.log('Validating email:', this.emailValue);
      if (!this.emailValue.includes('@')) {
        alert('Please enter a valid email address');
        isValid = false;
        console.warn('[OwnerProfile] Email validation failed');
      } else {
        payload.email = this.emailValue.trim();
      }
    } else if (field === 'phone') {
      console.log('Validating phone:', this.phoneValue);
      if (this.phoneValue.trim().length < 5) {
        alert('Phone number must be at least 5 characters');
        isValid = false;
        console.warn('[OwnerProfile] Phone validation failed');
      } else {
        payload.phone_number = this.phoneValue.trim();
      }
    }

    if (!isValid) {
      console.groupEnd();
      return;
    }

    console.log('[OwnerProfile] Payload to send:', payload);
    console.log('Calling ownerService.updateOwnerProfile...');

    this.ownerService.updateOwnerProfile(id, payload).subscribe({
      next: (response: any) => {
        console.log('[OwnerProfile] Update successful, response:', response);
        
        let updatedValue: string | undefined;
        if (field === 'name') {
          updatedValue = response.full_name || response.owner?.full_name;
          this.name.set(updatedValue || this.nameValue);
          console.log('Updated name to:', updatedValue);
        }
        if (field === 'email') {
          updatedValue = response.email || response.owner?.email;
          this.email.set(updatedValue || this.emailValue);
          console.log('Updated email to:', updatedValue);
        }
        if (field === 'phone') {
          updatedValue = response.phone_number || response.owner?.phone_number;
          this.phone.set(updatedValue || this.phoneValue);
          console.log('Updated phone to:', updatedValue);
        }

        // Update localStorage
        try {
          const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
          console.log('Current user in localStorage:', currentUser);
          const updatedUser = { ...currentUser, ...payload };
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          console.log('Updated user in localStorage:', updatedUser);
        } catch (e) {
          console.error('[OwnerProfile] Failed to update localStorage', e);
        }

        this.editing[field] = false;
        console.log(`Editing state for ${field} set to:`, this.editing[field]);
        console.groupEnd();
      },
      error: (err) => {
        console.error('[OwnerProfile] Update failed:', err);
        alert('Failed to update field');
        console.groupEnd();
      }
    });
  }
}