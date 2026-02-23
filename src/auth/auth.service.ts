import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor (
        private UsersService: UsersService,
        private jwtService: JwtService,
    ) {}

    generateToken(user: any) {
        return  {
            access_token: this.jwtService.sign({
                sub: user.id,
                email: user.email,
            })
        }
    }

    async register(email: string, password: string) {
        const check = await this.UsersService.findByEmail(email);
        if(check) throw new ConflictException('User already exist');

        const hashed = await bcrypt.hash(password, 10);

        const user = await this.UsersService.create({
            email,
            password: hashed,
        });

        return this.generateToken(user);
    }

    async validateUser(email: string, pass: string) {
        const user = await this.UsersService.findByEmail(email);

        if(!user) return null;

        const match = await bcrypt.compare(pass, user.password);
        if(!match) return null;

        return user;
    }

        async login(email: string, password: string) {
            const user = await this.validateUser(email, password);
            if(!user) throw new UnauthorizedException('Invalid email or pass');

            return this.generateToken(user);
        }
}

